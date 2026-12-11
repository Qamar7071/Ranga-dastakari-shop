/** Where an account lands after signing in: the owner's admin area or the customer dashboard. */
export const dashboardPath = ({ isAdmin }) => (isAdmin ? '/admin' : '/account')
