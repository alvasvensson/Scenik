# Backend and Frontend Template

Latest version: https://git.chalmers.se/courses/dit342/group-00-web

This template refers to itself as `group-00-web`. In your project, use your group number in place of `00`.

## Project Structure

| File        | Purpose           | What you do?  |
| ------------- | ------------- | ----- |
| `server/` | Backend server code | All your server code |
| [server/README.md](server/README.md) | Everything about the server | **READ ME** carefully! |
| `client/` | Frontend client code | All your client code |
| [client/README.md](client/README.md) | Everything about the client | **READ ME** carefully! |
| [docs/LOCAL_DEPLOYMENT.md](docs/LOCAL_DEPLOYMENT.md) | Local production deployment | Deploy your app local in production mode |

## Requirements

The version numbers in brackets indicate the tested versions but feel free to use more recent versions.
You can also use alternative tools if you know how to configure them (e.g., Firefox instead of Chrome).

* [Git](https://git-scm.com/) (v2) => [installation instructions](https://www.atlassian.com/git/tutorials/install-git)
  * [Add your Git username and set your email](https://docs.github.com/en/get-started/git-basics/setting-your-username-in-git)
    * `git config --global user.name "YOUR_USERNAME"` => check `git config --global user.name`
    * `git config --global user.email "email@example.com"` => check `git config --global user.email`
  * > **Windows users**: We recommend to use the [Git Bash](https://www.atlassian.com/git/tutorials/git-bash) shell from your Git installation or the Bash shell from the [Windows Subsystem for Linux](https://docs.microsoft.com/en-us/windows/wsl/install-win10) to run all shell commands for this project.
* [Chalmers GitLab](https://git.chalmers.se/) => Login with your **Chalmers CID** choosing "Sign in with" **Chalmers Login**. (contact [support@chalmers.se](mailto:support@chalmers.se) if you don't have one)
  * DIT342 course group: https://git.chalmers.se/courses/dit342
  * [Setup SSH key with Gitlab](https://docs.gitlab.com/user/ssh/#generate-an-ssh-key-pair)
    * Create an SSH key pair `ssh-keygen -t ed25519 -C "email@example.com"` (skip if you already have one)
    * Add your public SSH key to your Gitlab profile under https://git.chalmers.se/-/user_settings/ssh_keys
    * Make sure the email you use to commit is registered under https://git.chalmers.se/-/profile/emails
  * Checkout the [Backend-Frontend](https://git.chalmers.se/courses/dit342/group-00-web) template `git clone git@git.chalmers.se:courses/dit342/group-00-web.git`
* [Server Requirements](./server/README.md#Requirements)
* [Client Requirements](./client/README.md#Requirements)

## Getting started

```bash
# Clone repository
git clone git@git.chalmers.se:courses/dit342/group-00-web.git

# Change into the directory
cd group-00-web

# Setup backend
cd server && npm install
npm run dev

# Setup frontend
cd client && npm install
npm run serve
```

> Check out the detailed instructions for [backend](./server/README.md) and [frontend](./client/README.md).

## Visual Studio Code (VSCode)

Open the `server` and `client` in separate VSCode workspaces or open the combined [backend-frontend.code-workspace](./backend-frontend.code-workspace). Otherwise, workspace-specific settings don't work properly.

## System Definition (MS0)

### Purpose

Scenik is an interactive social media centered around exploring others and documenting your own outdoor experiences.
Users create posts, visible for everyone else, in which they describe a point or route of interest.
Posts include title, description, location, tags, and images. Users can interact with, sort and filter posts. 

### Pages

* Discovery: Displays a map with markers indicating the location of each post. Users can switch between map view and grid view to browse posts. Posts can be viewed, liked, or commented on. A zoomed-in map highlights the post location or route alongside post details. Users can also edit or delete their posts from this page.
* Login: Allows registered users to log in to access the website.
* Register: Enables new users to create an account.
* My Account: Shows the user’s profile and relevant account information. Users can edit their details here, while admins can access administrative controls.
* Create Post: Lets users create a new post by entering details, selecting a point or route on the map, and adding images.

### Entity-Relationship (ER) Diagram

![ER Diagram](./images/er_diagram.png)

## Advanced Feature Proposal 

**Backend Implementation**

- Self-Hosted Routing: Integrated GraphHopper as a local routing server instead of using an API.
- Pipeline integration: Created separate GraphHopper configs (config.yml and test-config.yml) and map files (large sweden-...osm.pbf for production, tiny test-map.osm.pbf for CI). Used npm run scripts, wait-on, and Newman to start the Express server and the GraphHopper server in parallel, wait for readiness, and then execute the tests. Added new test for getRoute endpoint.
- GeoJSON and Leaflet: Used MongoDB's GeoJSON Point and a 2dsphere index in the Post schema to enable fast geospatial queries ($near, $geoWithin). Posts are now returned as GeoJSON Features or FeatureCollections.
- Routing Integration: Added a dedicated backend endpoint (/v2/route) that converts waypoint arrays, sends the request to the local GraphHopper server, and returns the result to the frontend.

**Frontend Implementation**
- Map Visualization: Use the backend's GeoJSON FeatureCollections to render posts as markers on the map with tooltips.
- Route Creation: Allow users to define multiple waypoints on the map. These will be sent to the backend routing endpoint. The resulting route geometry (polyline) will be rendered on the map using Leaflet and saved/associated with the post.
- Server-Side Focus: All heavy lifting (routing, and geospatial queries) will remain on the server to keep the frontend fast and focused on rendering and user interaction.



## Teaser (MS3)

![Teaser](./images/teaser.png)
