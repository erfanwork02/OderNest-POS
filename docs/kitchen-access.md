# Kitchen access

Kitchen staff and Admin accounts can open Kitchen. Waiter and Cashier accounts cannot see its Home button or access its page or dedicated API endpoints. Access is checked against the current database role on every API request.

## Create a kitchen account

1. Sign in with an existing Admin account.
2. Open Home → Kitchen → Add kitchen employee.
3. Register the employee. This form assigns the Kitchen role.
4. Sign out, then sign in with the new employee account. Kitchen opens automatically.

Existing employees are not automatically reassigned. Create a Kitchen account for kitchen employees through the Admin form. Public signup still supports Waiter and Cashier; creating Kitchen or Admin accounts now requires an existing Admin session, preventing users from granting themselves kitchen access.

## Order preparation

The queue refreshes every five seconds and has three tabs: In Progress, Ready, and Completed. Mark ready moves a prepared order out of In Progress into Ready. Mark picked up moves a Ready order into Completed. Completed means picked up; it does not record payment or release the table. Completed orders remain visible in their own tab and stay in the database. The server rejects skipping from In Progress to Completed, and a stale update cannot reopen a completed order. Repeating the same successful action is safe.

## Validation

Backend integration tests cover role restrictions, account creation, queue contents, preparation transitions, repeat updates, completed-order protection, invalid IDs, and role revocation. Frontend tests cover allowed roles and status filtering. The production build and lint checks for changed frontend files pass. The local browser demo was also verified through sign-in and the complete In Progress → Ready → Completed pickup flow using sample data.
