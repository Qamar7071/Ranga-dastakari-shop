/** Where an account lands after signing in: the owner's admin area, a seller's shop dashboard or the buyer dashboard. */
export const dashboardPath = ({ isAdmin, isSeller }) => (isAdmin ? '/admin' : isSeller ? '/seller' : '/account')
