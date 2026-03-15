export const createNodeSdkInitConfig = ({ credentialsPath, env }) => ({
  credentialsPath,
  env
})

export const extractCallerIdentity = ({ customUserId, openId, uid }) => ({
  customUserId,
  openId,
  uid
})

export const createCustomLoginTicketRequest = ({
  customUserId,
  expireMs,
  refreshMs
}) => ({
  customUserId,
  options: {
    expire: expireMs,
    refresh: refreshMs
  }
})

export const normalizeEndUserInfo = ({ customUserId, uid, username }) => ({
  customUserId,
  uid,
  username
})
