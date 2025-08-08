# Trackocity Script For Clients

## Description

This project is built using [Vite](https://vitejs.dev/). It is designed to generate a **JavaScript tracking script** for Trackocity clients.

## Getting Started

### 📌 How It Works:

- Clients integrate the generated script into their website.
- The script collects and tracks relevant data.
- The data is then used for analytics and insights.

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your system.

## Installation

1. Clone this repository:
   ```sh
   git clone https://github.com/ankur162/client_side_script.git
   ```
2. Navigate to the project directory:
   ```sh
   cd client_side_script
   ```
3. Install dependencies:
   ```sh
   npm install
   ```

## Usage

### Development Server

To start the development server, run:

```sh
npm run dev
```

This will start a local development server .

### Build for Production

To create a production-ready build, run:

```sh
npm run build
```

This will generate optimized static files inside the `dist` directory.

## Folder Structure

```

├── src             # Source files
│   ├── app.js      # main code of script to generate build
│
├── index.html      #dummy html file for testing script
├── dist            # Production build output
├── vite.config.js  # Vite configuration
├── package.json    # Project dependencies and scripts
└── README.md       # Project documentation
```

# About vite.config.js

## Vite Configuration (`vite.config.js`)

The project is configured using `vite.config.js`. Below are the important settings:

#### 1. **`build.emptyOutDir: true`**

- Clears the output directory (`dist-0`) before building to ensure a fresh build.

#### 2. **Rollup Plugins (`babel`)**

- Uses **Babel** for transpiling modern JavaScript.
- Targets browsers with **`> 0.25%, not dead`** (widely used, actively maintained browsers).
- Excludes `node_modules/**` to improve build performance.
- Ensures the code runs on a wider range of browsers.

#### 3. **Rollup Input & Output**

- **Input File:** `src/app.js` (Main entry point).
- **Output Directory:** `dist-0`.
- **Output File Name:** `bundle.js`.
- **Format:** `es` (ECMAScript module).
- **Exports Mode:** `named`.

#### 4. **Minification & Terser Options**

- Uses **Terser** for minifying JavaScript.
- **Mangles variable names** for smaller file sizes.
- **Preserves `callInfoDataFunction`** to avoid breaking critical functions.

#### 5. **`preserveEntrySignatures: 'strict'`**

- Ensures that module exports remain consistent with the original source files.
- Prevents Rollup from modifying or simplifying how exports are handled.
- Helps maintain compatibility when using named exports across multiple modules.
- Useful when integrating with external libraries that rely on specific export structures.

This configuration optimizes the build while ensuring compatibility with modern browsers.

# About The Code In src/app.js

It contains function which calls all the functions
from those, captured sessionid,visitorid,useragent details,if that contains any input fields captured those data,url params,fbp cookie,fbevent id,
current url with params,cart id,sessionStorageid.

1)visitor id:
From finger print js,visitor id is generated (because to identify visitor even they are from incognito mode).

2)ToCheckIsReadyAndCheckSessionId:
In this,first checks if it contain any session id in the localstorage if it not contain generate the unique session id and stores in the localstorage.This must be happen immediatedly after the page loaded so document.readyState condition is included.

3)ToGetUserInfoWithNavigator:
In this,getting userInfo with the help of Navigator object in js.In this we are getting
userAgent details,that user is in online or not,platfrom details,geolocation,cookies are enabled or not and language.

4)Tocapturefbpcookieifitcontain:
If any website is connected or integrated with facebook it gives the cookie called fbp cookie.In this we are checked
that website contain that cookie or not.

5)getUrlParams:
In this if any url is not present in the function,that url will be the current url only.
From that url, capturing parameters(in the url after ? symbol whatever present those are called parameters),
if that contains removes all the unnecessary characters and seperated those parameters with possible seperators and then,encoded that url to get
encoded(ex:in url space is indicated with %20 that is replaced with space) key and value pairs.

Based on the usage,if we want to remove non numeric characters from that key,value pairs that is also possible with removeNonNumeric argument
of that function.

6)toCaptureFbcookieAndEid:
If any website is integrated with facebook it create an another cookie which is facebook event id.
In this check if that consists that cookie or not.

7)toGetCartId:
This is also a cookie which is used to understand that user is a new or not(if new,they don't contain a cartid).
In this check if that consists that cart cookie or not.

8)ToStoreSessionStorageId:
Session storage is only persists until that webpage is open or that session is not over.
In this,checking in that session,if that is the first page, means if that doesnot contain a previous page(to confirm that session is started),
sessionstorageid is generated for that and stored in the session storage.

9)ToStoreCurrentUrlandParams:
Same like 5th function,In this also same logic.But here url is the current url.
In this current url,parameters key value pairs and previous url(if that is not a null) are getting.

10)In the form:
**_Created one form(Form.js),iframe(iframe.html) for testing purpose_**
In this we are checking in the website is there any input fields(in the Iframes also).
If that consists any input fields captured those through DOM as a nodeslists after, those input fields are captured with
forEach function.

capture those input field's data after clicking any button in the website(that button may have a input type with button or with button tag
,through DOM captured these and added event listener click to get that captured data).

(If this if input field is related to email that must be a valid email so,for that we validated that email value
with regex and If that inputField is related to phone number added the condition that,that value is must be in between 7 to 16 characters
).

11)findEmails:
In this capturing,if any p,span and anchor element(accessing through DOM) consists an email(should contain "@" and not contain spaces in between).

**\*\***API CALLS**\*\***
baseUrl:https://trackocity-endpoint-v5zkx2mbna-em.a.run.app
1)Gusid API:
Endpoint:/external/gusid?apiKey=
API TYPE:POST
params:apiKey=productId+sessionid=>converted to hashedapikey with importing { SHA256 } from 'crypto-js',created hashString function to create a hashedapikey
headers: 'Content-Type': 'application/json',
sessionId:userDetails.sessionid (here we are passing sessionid)
body: user's => productId,creationAt,gusId(visitorid),clickId(sessionid)

2)Info API:
Endpoint:/external/info?apiKey=
API TYPE:POST
params:apikey(hashedapikey)(same as 1st api)
headers: 'Content-Type': 'application/json',
sessionId:userDetails.sessionid
body: users's=>productId,creationAt,gusId(visitorid),clickId(sessionid),jsonBody(userDetails)
