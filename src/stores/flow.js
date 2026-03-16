import { defineStore } from 'pinia'
import axios from 'axios'
import {
    createAiSessionArchiveEntry,
    mergeAiSessionArchive,
    readAiSessionArchive,
    writeAiSessionArchive
} from './flowSessionArchive'
import { ensureConsumerAiRequestContext } from '../core/auth/consumerAiAuthSession'
import { createRuntimePageEventTracker } from '../core/events/runtimeEventTracker'

// Ensure axios uses the correct backend base URL (FastAPI runs on 8000 by default)
const apiClient = axios.create({
    baseURL: 'http://localhost:8000',
    timeout: 10000
})

const runtimeEventTracker = createRuntimePageEventTracker()
const trackConsumerEventSafely = async (payload) => {
    try {
        await runtimeEventTracker.trackBusinessEvent(payload)
    } catch {
        // Ignore telemetry failures so core flow stays available.
    }
}

export const useFlowStore = defineStore('flow', {
    state: () => ({
        // AI Quiz Answers
        quizAnswers: {
            q1: '', // e.g. '清爽解腻'
            q2: '', // e.g. '办公'
            q3: ''  // e.g. '花香'
        },
        // AI Recommendation Result
        aiResult: {
            userType: '',     // e.g. '清润花香型'
            description: '',  // e.g. '你偏好轻盈细腻的茶香'
            skus: []          // Recommended products
        },
        aiSessions: [],
        lastAiSessionId: '',
        lastSubmittedAt: '',
        // Lottery Result
        lotteryResult: {
            prizeId: null,
            prizeName: '',
            isWin: false
        },
        // User Form Info
        userInfo: {
            phone: ''
        }
    }),
    actions: {
        setAnswer(questionKey, value) {
            this.quizAnswers[questionKey] = value
        },
        setAiResult(result) {
            this.aiResult = result
        },
        hydrateAiSessions(storage = globalThis.localStorage) {
            this.aiSessions = readAiSessionArchive({ storage })
        },
        setLotteryResult(result) {
            this.lotteryResult = result
        },
        setPhone(phone) {
            this.userInfo.phone = phone
        },
        archiveAiSession({
            actorType = 'consumer',
            brandId,
            openid = '',
            sessionId = '',
            storage = globalThis.localStorage,
            submittedAt = new Date().toISOString()
        }) {
            const entry = createAiSessionArchiveEntry({
                actorType,
                answers: this.quizAnswers,
                brandId,
                openid,
                result: this.aiResult,
                sessionId,
                submittedAt
            })
            const sessions = mergeAiSessionArchive({
                entry,
                sessions: this.aiSessions
            })

            this.aiSessions = sessions
            this.lastAiSessionId = entry.sessionId
            this.lastSubmittedAt = entry.submittedAt
            writeAiSessionArchive({
                sessions,
                storage
            })

            return entry
        },
        async submitQuizToAi(brandId = 1, { client = apiClient, storage = globalThis.localStorage } = {}) {
            try {
                const authContext = ensureConsumerAiRequestContext({
                    brandId,
                    channel: 'quiz',
                    storage
                })
                await trackConsumerEventSafely({
                    brandId,
                    channel: 'quiz',
                    eventName: 'quiz_submit',
                    page: '/quiz',
                    properties: {
                        answers: this.quizAnswers
                    },
                    runtimeModules: []
                })
                const response = await client.post('/ai/analyze-taste', {
                    brand_id: brandId,
                    openid: authContext.openid,
                    q1: this.quizAnswers.q1,
                    q2: this.quizAnswers.q2,
                    q3: this.quizAnswers.q3,
                    session_id: authContext.sessionId,
                    user_id: authContext.userId
                }, {
                    headers: authContext.headers
                })

                this.setAiResult({
                    userType: response.data.userType,
                    description: response.data.description,
                    skus: []
                })
                this.archiveAiSession({
                    actorType: authContext.actorType,
                    brandId,
                    openid: authContext.openid,
                    sessionId: authContext.sessionId,
                    storage
                })
                await trackConsumerEventSafely({
                    brandId,
                    channel: 'quiz',
                    eventName: 'ai_reply',
                    page: '/result',
                    properties: {
                        fallback: false,
                        userType: response.data.userType ?? ''
                    },
                    runtimeModules: []
                })
                return true
            } catch (error) {
                console.error("AI Request failed:", error)
                // Fallback for safety so the user isn't stuck
                this.setAiResult({
                    userType: '雅客 · 清茗',
                    description: '茶童偶感风寒，未能即刻研判。这杯清茗，愿能为您扫落今日的纷扰。',
                    skus: []
                })
                const authContext = ensureConsumerAiRequestContext({
                    brandId,
                    channel: 'quiz',
                    storage
                })
                this.archiveAiSession({
                    actorType: authContext.actorType,
                    brandId,
                    openid: authContext.openid,
                    sessionId: authContext.sessionId,
                    storage
                })
                await trackConsumerEventSafely({
                    brandId,
                    channel: 'quiz',
                    eventName: 'ai_reply',
                    page: '/result',
                    properties: {
                        fallback: true
                    },
                    runtimeModules: []
                })
                return false
            }
        },
        resetFlow() {
            this.quizAnswers = { q1: '', q2: '', q3: '' }
            this.aiResult = { userType: '', description: '', skus: [] }
            this.lotteryResult = { prizeId: null, prizeName: '', isWin: false }
            this.userInfo = { phone: '' }
            this.lastAiSessionId = ''
            this.lastSubmittedAt = ''
        }
    }
})
