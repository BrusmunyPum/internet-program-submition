# Week 5: Explain it

## 1. Refreshing on `/events/2`

In development the Vite dev server answered. It has a history-API fallback: when a path matches no real file, it sends back `index.html`, and then Vue Router reads the URL and shows the right page. After deployment the production server (nginx, Apache, a static host) must do the same: for any path that is not a real file, return `index.html` with status 200 (for example `try_files $uri /index.html;` in nginx). Without it, a refresh on `/events/2` asks the server for a file that does not exist and gets a 404.

## 2. Can a student still create an event?

Yes. The guard only runs in the browser, so it is a convenience for honest users. A student can skip the UI and send `curl -X POST http://localhost:3000/events -H "Content-Type: application/json" -d '{...}'`, or switch the role in the header, which is just a value in a Pinia store. The server must stop them: it has to check on every `POST /events` that the caller is logged in and is an organiser (and validate the body again). This comes with authentication in week 8.

## 3. Why `watch(id, { immediate: true })` and not `onMounted`

When you go from `/events/2` to `/events/3`, Vue Router reuses the same `EventDetailPage` component instance and only changes the `id` prop. `onMounted` runs once, so the page would keep showing event 2 (or load nothing) while the URL says 3. The watcher runs again for every new id, and `immediate: true` makes it also run for the first one, so it covers the first load too.

## 4. Why `storeToRefs(store)` and not `const { events } = store`

A Pinia store is a reactive object. Destructuring copies the current value of `events` into a plain local variable, so it never updates when the store changes (the page would stay empty after `fetchAll`). `storeToRefs` turns the state and getters into refs that stay linked to the store, so the template updates. Actions such as `fetchAll` are plain functions and can be destructured directly.

## 5. What if the PATCH fails after the POST?

The booking is saved but the event's `booked` count is not increased, so the data is inconsistent: the user holds seats that the event still shows as free, and it can be overbooked. The server should do both changes in one atomic step: a single `POST /bookings` endpoint that, inside a database transaction, checks the free seats, inserts the booking and updates the seat count, so either both happen or neither does. The server also decides the seat count, not the client.
