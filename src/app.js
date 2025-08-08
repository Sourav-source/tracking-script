import FingerprintJS from "@fingerprintjs/fingerprintjs";
import sha256 from "crypto-js/sha256";

const hashString = (inputString) => sha256(inputString).toString();
let pageLoad = 0;
let fingerprintId = JSON.parse(localStorage.getItem("__fingerprint_Id"));
let callInfoFunction = false;
let isAlreadyHandleClicked = false;
let setSession = 0;
let setSubmit = 0;
let setCart = 0;
let isCartViewed = 0;
let isShopify;
let ShopifyEventUrl = null;
let checkout_token = null;
let userGeoLocation = null;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex =
  /^\+?\d{1,4}?[-.\s]?(\(?\d{1,4}?\))?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/;
const nameRegex = /^[\p{L}\p{M}'\s.-]+$/u;

const baseUrl = determineBaseUrl();
const productId = window.location.href.includes("http://localhost:")
  ? 111111
  : CONSTANT_VARIABLE;

function determineBaseUrl() {
  try {
    const currentUrl = window.location.href;

    let baseUrl;

    if (currentUrl.includes("https://stagging.trackocity.io")) {
      baseUrl = "https://qa.trackocity.io";
    } else if (currentUrl.includes("http://localhost:")) {
      baseUrl = "https://qa.trackocity.io";
    } else {
      baseUrl = "https://collect.trackocity.io";
    }

    return baseUrl;
  } catch (error) {
    return "https://collect.trackocity.io";
  }
}

const getCurrentDateTime = () => {
  const currentDate = new Date();

  const year = currentDate.getFullYear().toString().slice();
  const month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  const day = currentDate.getDate().toString().padStart(2, "0");

  const formattedDate = `${year}-${month}-${day}`;

  const hours = currentDate.getHours().toString().padStart(2, "0");
  const minutes = currentDate.getMinutes().toString().padStart(2, "0");
  const seconds = currentDate.getSeconds().toString().padStart(2, "0");
  const milliseconds = currentDate
    .getMilliseconds()
    .toString()
    .padStart(3, "0");

  const formattedTime = `${hours}:${minutes}:${seconds}.${milliseconds}`;

  return `${formattedDate} ${formattedTime}`;
};

const toGetVisitorId = async () => {
  try {
    const fp = await FingerprintJS.load();
    const result = await fp.get();
    const visitorId = result.visitorId;
    localStorage.setItem("__visitor_ID", JSON.stringify(visitorId));
    // console.log(`visitorId is ${visitorId}`);
    return visitorId;
  } catch (error) {
    console.log("Error getting visitorId:", error);
    return null;
  }
};

const ToCheckIsReadyAndCheckSessionId = () => {
  return new Promise((resolve) => {
    const checkAndGenerateSessionId = () => {
      const generateSessionId = () => {
        setSession = 1;
        return Date.now() + "-" + Math.random().toString(36).substring(2, 9);
      };

      let session_Id = localStorage.getItem("__session_ID");

      if (!session_Id) {
        session_Id = generateSessionId();
        localStorage.setItem("__session_ID", session_Id);
        localStorage.setItem("isGusidDataFetched", "false");
      }

      return session_Id;
    };

    const checkReadyState = () => {
      if (
        document.readyState === "complete" ||
        document.readyState === "interactive"
      ) {
        const sessionId = checkAndGenerateSessionId();
        resolve(sessionId);
      } else {
        setTimeout(checkReadyState, 500);
      }
    };

    checkReadyState();
  });
};

function getCanvasFingerprint() {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "top";
    ctx.font = "14px Arial";
    ctx.fillStyle = "#f60";
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("Hello, world!", 2, 15);
    ctx.strokeStyle = "#f60";
    ctx.strokeText("Hello, world!", 4, 17);
    return canvas.toDataURL();
  } catch (error) {
    sendError(error, "getCanvasFingerprint function ");
    return null;
  }
}

async function getGeolocation() {
  try {
    const response = await fetch(
      "https://pro.ip-api.com/json?key=TtfUV9bbnnC0TDr&fields=country,regionName,city,lat,lon,proxy"
    );
    const data = await response?.json();

    let useful_location_Data = {
      city: data.city,
      region: data.regionName,
      country: data.country,
      latitude: data.lat,
      longitude: data.lon,
      proxy: data.proxy,
    };

    userGeoLocation = useful_location_Data;
    return useful_location_Data;
  } catch (error) {
    sendError(
      error,
      "http://pro.ip-api.com/json?key=TtfUV9bbnnC0TDr&fields=country,regionName,city,lat,lon"
    );
    console.log("Error fetching geolocation data ", error);
    return null;
  }
}

const navigatorDetails = async () => {
  try {
    const colorDepth = window.screen.colorDepth;
    const screenWidth = window.screen.width;
    const screenHeight = window.screen.height;
    const hardwareConcurrency = navigator.hardwareConcurrency;
    const deviceMemory = navigator.deviceMemory || "Not available";
    const maxTouchPoints = navigator.maxTouchPoints;
    return {
      colorDepth,
      screenWidth,
      screenHeight,
      hardwareConcurrency,
      deviceMemory,
      maxTouchPoints,
    };
  } catch (error) {
    sendError(error, "navigatorDetails function");
    return null;
  }
};

const ToGetUserInfoWithNavigator = async () => {
  try {
    const userAgentInfo = navigator.userAgent;
    const isOnline = navigator.onLine;
    const isCookiesEnabled = navigator.cookieEnabled;
    const language = navigator.language;
    const deviceType = /Mobi|Android/i.test(navigator.userAgent)
      ? "mobile"
      : "desktop";
    const timezoneOffset = new Date().getTimezoneOffset();

    return {
      userAgentInfo,
      isOnline,
      isCookiesEnabled,
      language,
      deviceType,
      timezoneOffset,
    };
  } catch (error) {
    sendError(error, "ToGetUserInfoWithNavigator function");
    return null;
  }
};

const getUrlParams = (
  givenUrl,
  decode = true,
  removeNonNumeric = false,
  paramName
) => {
  try {
    let url = givenUrl || window.location.href;
    let queryString = url.toString().split("?")[1];

    if (!queryString) {
      return {};
    }

    queryString = queryString
      .toString()
      .replace(/\[|\]/g, "")
      .replace(/\[/g, "")
      .replace(/\]/g, " ")
      .replace(/[*/]/g, "")
      .replace(/[**]/g, "");

    const paramPairs = queryString.split(/[#,&?]+/);
    let paramsObject = {};

    paramPairs.forEach((pair) => {
      let [key, value] = pair.split("=");
      if (key && value) {
        if (decode) {
          try {
            paramsObject[key] = decodeURIComponent(value);
          } catch (e) {
            console.log(e, "error");
          }
        } else {
          paramsObject[key] = value;
        }

        if (removeNonNumeric) {
          value = value.replace(/\D/g, "");
          value = value.replace(/\[|\]/g, "");
          paramsObject[key] = value;
          paramsObject[key] = value;
        }
      }
    });

    if (paramName) {
      let counter = 0;
      for (let param in paramsObject) {
        if (param === paramName) {
          counter += 1;
        }
      }
      if (counter === 0) {
        console.log(`"${paramName}" is not present`);
      }
    }

    return paramsObject;
  } catch (error) {
    sendError(error, "getUrlParams functin");
    return null;
  }
};

const toGetUtmParam = () => {
  try {
    const result = getUrlParams("", "", "", "utm_term");
    return result !== undefined ? result : null;
  } catch (error) {
    return null;
  }
};

const toCaptureFbcookieAndEid = () => {
  try {
    const eventIds = performance
      .getEntriesByType("resource")
      .filter(
        (entry) =>
          entry.name.includes("facebook") &&
          entry.name.includes("/tr") &&
          entry.name.includes("eid=")
      );

    if (eventIds.length === 0) {
      return null;
    }

    const fbpRegex = /fbp=([^&]+)/;
    const eidRegex = /eid=([^&]+)/;

    for (let entry of eventIds) {
      const fbpMatch = entry.name.match(fbpRegex);
      const eidMatch = entry.name.match(eidRegex);

      if (fbpMatch && eidMatch) {
        const fbpValue = fbpMatch[1];
        const eidValue = eidMatch[1];
        return `${fbpValue}.${eidValue}`;
      }
    }

    return null;
  } catch (error) {
    sendError(error, "toCaptureFbcookieAndEid function");
    return null;
  }
};

function getFbpCookieValue() {
  try {
    const cookieString = document.cookie;

    const match = cookieString.match(/(^|;\s*)_fbp\s*=\s*([^;]+)/);

    if (match && match[2]) {
      return match[2]; // Return the captured value
    } else {
      return null; // Return null if the _fbp cookie is not found
    }
  } catch (error) {
    sendError(error, "getFbpCookieValue function");
    return null;
  }
}

function getFbcCookieValue() {
  try {
    const cookieString = document.cookie;

    const match = cookieString.match(/(^|;\s*)_fbc\s*=\s*([^;]+)/);

    if (match && match[2]) {
      return match[2];
    } else {
      return null;
    }
  } catch (error) {
    sendError(error, "getFbcCookieValue function");
    return null;
  }
}

const toGetCartId = () => {
  try {
    const cartMatch = document.cookie.match("(^|;)\\s*cart\\s*=\\s*([^;]+)");
    return cartMatch && cartMatch.length > 0 ? cartMatch.pop() : null;
  } catch (error) {
    return null;
  }
};

const ToStoreSessionStorageId = () => {
  try {
    let sessionStorageId = JSON.parse(
      sessionStorage.getItem("__session_storage_ID")
    );

    if (!sessionStorageId) {
      sessionStorageId = generateSessionStorageId();
      sessionStorage.setItem(
        "__session_storage_ID",
        JSON.stringify(sessionStorageId)
      );
    }

    function generateSessionStorageId() {
      return Date.now() + "-" + Math.random().toString(36).substring(2, 9);
    }

    return sessionStorageId;
  } catch (error) {
    return null;
  }
};

const ToStoreCurrentUrlandParams = () => {
  try {
    const url = document.location.href;
    let details = {};
    const urldetails = {};
    urldetails["url"] = ShopifyEventUrl || url;
    details["urlDetails"] = urldetails;

    const queryString = url.toString().split("?")[1];
    if (!queryString) {
      details["urlparams"] = "no params";
    } else {
      const paramPairs = queryString
        .toString()
        .replace(/\[|\]/g, "")
        .replace(/\[/g, "")
        .replace(/\]/g, " ")
        .replace(/[*/]/g, "")
        .replace(/[**]/g, "")
        .split(/[#,&?]+/);

      const paramsObject = {};
      paramPairs.forEach((pair) => {
        let [key, value] = pair.split("=");
        if (key && value) {
          paramsObject[key] = decodeURIComponent(value);
        }
      });

      urldetails["urlparams"] = paramsObject;
    }

    return details;
  } catch (error) {
    return null;
  }
};

const getCurrentUrlParams = () => {
  try {
    // Include currenturlparams with prevpagedetails
    const currenturlparams = ToStoreCurrentUrlandParams();
    return {
      ...currenturlparams,
      prevpagedetails:
        document.referrer !== "" ? document.referrer : "No referrer",
    };
  } catch (error) {
    return null;
  }
};

const emailKeywords = [
  "Email",
  "email",
  "invitee_email",
  "hemail",
  "cemail",
  "payer_email",
  "checkoutemail",
  "customer_email",
  "email-address-lead",
  "email-lead",
  "buyer_email",
  "billing_email",
  "inf_field_Email",
  "EMAIL",
  "email_address",
  "emailAddress",
  "email-address",
  "he",
  "cf-email",
  "mailid",
  "mail",
];
const nameKeywords = [
  "billing_first_name",
  "billing_last_name",
  "name",
  "enter your name",
  "fullname",
  "full-name",
  "full name",
  "first name",
  "last name",
  "first-name",
  "f-name",
  "first_name",
  "f_name",
  "f name",
  "firstname",
  "First Name",
  "firstName",
  "FirstName",
  "fname",
  "fname-lead",
  "fname_lead",
  "last-name",
  "l-name",
  "last_name",
  "l_name",
  "l name",
  "lastname",
  "Last Name",
  "lastName",
  "LastName",
  "lname",
  "lname-lead",
  "lname_lead",
  "surname",
  "Surname",
  "sur_name",
  "full_name",
  "complete-name",
  "complete_name",
  "complete name",
  "completename",
  "Full Name",
  "fullName",
  "FullName",
  "name-lead",
  "name_lead",
];
const phoneKeywords = [
  "billing_phone",
  "text_reminder_number",
  "sms_number",
  "answer_",
  "inf_custom_PhonenumberorSkypeID",
  "inf_field_Phone1",
  "Phone1",
  "phone",
  "mobile",
  "customer_valid_phone",
  "Phone Number",
  "Phone",
  "tel",
  "phone-lead",
  "phone_lead",
  "phone_number",
  "phoneNumber",
  "phone-number",
  "phone_number_lead",
  "phone_number-lead",
  "ph",
  "cellPhoneNumber",
  "phonenumber",
  "phone number",
  "Enter your phone number",
  "WhatsApp no :",
];

let lastInputValues = {};
const isEqual = (obj) => {
  const keys1 = Object.keys(obj);
  const keys2 = Object.keys(lastInputValues);
  if (keys1.length !== keys2.length) {
    lastInputValues = { ...obj };
    return false;
  }

  for (let key of keys1) {
    if (obj[key] !== lastInputValues[key]) {
      lastInputValues = { ...obj };
      return false;
    }
  }
  return true;
};

async function sendError(error, errorUrl) {
  const url = `${baseUrl}/external/error`;
  let sessionId = localStorage.getItem("__session_ID");
  let ErrorTime = getCurrentDateTime();

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        sessionId: sessionId,
      },
      body: JSON.stringify({
        productId: productId,

        error: {
          name: error?.name,
          message: error?.message,
          stack: error?.stack, // include stack trace for more detailed debugging
          url: errorUrl,
          creation_at: ErrorTime,
        },
      }),
    });
  } catch (error) {
    console.log("error ", error?.message);
  }
}

function isShopifySite() {
  try {
    if (isShopify) return isShopify;

    // 1. Check for Shopify-specific meta tags
    const metaTags = document.querySelectorAll(
      'meta[name="shopify-digital-wallet"]'
    );
    if (metaTags.length > 0) {
      isShopify = true;
      return true;
    }

    const scripts = Array.from(document.scripts).map((script) => script.src);
    if (
      scripts.some(
        (src) =>
          src.includes("cdn.shopify.com") ||
          src.includes("shopifycloud.com") ||
          src.includes("shopifyassets.com")
      )
    ) {
      isShopify = true;
      return true;
    }

    if (
      window.location.pathname.includes("/collections/") ||
      window.location.pathname.includes("/products/")
    ) {
      isShopify = true;
      return true;
    }

    const cookies = document.cookie;
    if (
      cookies.includes("_shopify_y") ||
      cookies.includes("_shopify_s") ||
      cookies.includes("cart_sig")
    ) {
      isShopify = true;
      return true;
    }

    return false;
  } catch (error) {
    return true;
  }
}

let ShopifyInputValues = {};
async function callInfoDataFunction(event) {
  if (!event) return;

  ShopifyEventUrl = event?.context?.document?.location?.href;

  if (event.name === "checkout_completed") {
    pageLoad = 0;
    checkout_token = event?.data?.checkout?.token;
    sendData();
  }

  if (event.name === "product_added_to_cart") {
    pageLoad = 0;
    setCart = 1;
    sendData();
  }

  if (event.name === "cart_viewed") {
    pageLoad = 0;
    isCartViewed = 1;
    sendData();
  }

  if (event.name === "input_blurred") {
    let el = event?.data?.element;

    let inputTypeList = ["text", "email", "tel"];

    if (inputTypeList.includes(el?.type)) {
      if (isValidInputValue(el)) {
        pageLoad = 0;

        let { phone, email, name } = ShopifyInputValues;

        let finalInputValues = {};

        Object.entries({ phone, email, name }).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            finalInputValues[key] = value;
          }
        });

        let inputEquals = isEqual(finalInputValues);

        if (!inputEquals) {
          sendData(finalInputValues);
        }
      }
    }
  }

  if (event.name === "form_submitted") {
    let el = event?.data?.element;
    if (!el?.action.includes("/cart/add")) {
      pageLoad = 0;
      setSubmit = 1;
      sendData();
    }
  }

  function isValidInputValue(inputData) {
    if (inputData.type === "email") {
      if (emailRegex.test(inputData?.value)) {
        ShopifyInputValues = { ...ShopifyInputValues, email: inputData?.value };
        return true;
      }
    }

    if (inputData.type === "tel") {
      if (phoneRegex.test(inputData?.value)) {
        ShopifyInputValues = { ...ShopifyInputValues, phone: inputData?.value };
        return true;
      }
    }

    if (inputData?.type === "text") {
      if (inputData?.value === "") return;
      const targetKeys = ["phone", "name", "mail", "number"];
      const idLower = inputData.id?.toLowerCase() || "";
      const nameLower = inputData.name?.toLowerCase() || "";

      const matchedKey = targetKeys.find(
        (key) => idLower.includes(key) || nameLower.includes(key)
      );

      if (matchedKey) {
        if (matchedKey === "phone" || matchedKey === "number") {
          ShopifyInputValues = {
            ...ShopifyInputValues,
            phone: inputData?.value,
          };
        } else if (matchedKey === "name") {

          if (idLower.includes("first") || nameLower.includes("first")) {
            ShopifyInputValues = {
              ...ShopifyInputValues,
              firstName: inputData?.value.trim(),
            };
          } else if (idLower.includes("last") || nameLower.includes("last")) {
            ShopifyInputValues = {
              ...ShopifyInputValues,
              lastName: inputData?.value.trim(),
            };
          } else {
            ShopifyInputValues = {
              ...ShopifyInputValues,
              name: inputData?.value.trim(),
            };
          }
          if (ShopifyInputValues.firstName || ShopifyInputValues.lastName) {
            const firstName = ShopifyInputValues.firstName || "";
            const lastName = ShopifyInputValues.lastName || "";

            ShopifyInputValues.name = [firstName, lastName]
              .filter(Boolean)
              .join(" ")
              .trim();
          }
        } else if (matchedKey === "mail") {
          ShopifyInputValues = {
            ...ShopifyInputValues,
            email: inputData?.value,
          };
        }
        return true;
      }
    }

    return false;
  }
}

async function sendData(inputValues) {
  try {
    const userDetails = await fetchData();
    const apiKey = productId + userDetails.sessionstorageid;
    const hashedApiKey = hashString(apiKey);
    if (inputValues && Object.keys(inputValues).length > 0) {
      await fetchInfoData(hashedApiKey, userDetails, inputValues);
    } else {
      await fetchInfoData(hashedApiKey, userDetails);
    }
    setCart = 0;
    setSubmit = 0;
  } catch (error) {
    setCart = 0;
    setSubmit = 0;
    console.error("Error sending data:", error);
  }
}

window.addEventListener("message", function (event) {
  const message = event.data;
  if (message?.type === "__trackocity-iframe_") {
    sendData(message.data);
  }
});

const fetchData = async (inputValues) => {
  let customerInfo = inputValues;
  let data = {};

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const waitForGARequests = async (timeout = 3000) => {
    const start = Date.now();
    return new Promise((resolve) => {
      const check = () => {
        const resources = window.performance.getEntriesByType("resource");
        const found = resources.some(
          (r) =>
            r.name.includes("google-analytics.com") ||
            r.name.includes("googletagmanager.com")
        );
        if (found || Date.now() - start > timeout) {
          resolve();
        } else {
          requestAnimationFrame(check);
        }
      };
      check();
    });
  };

  // Helper: Wait for dataLayer client_id
  const getClientIdFromGA4 = () => {
    if (window.dataLayer && Array.isArray(window.dataLayer)) {
      for (const item of window.dataLayer) {
        if (item?.client_id) {
          return item.client_id;
        }
      }
    }
    return null;
  };

  const getClientIdFromGA4Async = () => {
    return new Promise((resolve) => {
      const existingId = getClientIdFromGA4();
      if (existingId) {
        resolve(existingId);
        return;
      }

      const observer = new MutationObserver(() => {
        const clientId = getClientIdFromGA4();
        if (clientId) {
          observer.disconnect();
          resolve(clientId);
        }
      });

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });

      setTimeout(() => {
        observer.disconnect();
        resolve(null);
      }, 3000);
    });
  };

  let set_sessionId =
    (await ToCheckIsReadyAndCheckSessionId()) ||
    localStorage.getItem("__session_ID");

  const visitorIdPresent = JSON.parse(localStorage.getItem("__visitor_ID"));
  const visitorId = !visitorIdPresent
    ? await toGetVisitorId()
    : visitorIdPresent;

  await sleep(500);

  await Promise.all([waitForGARequests(), getClientIdFromGA4Async()]);

  data["sessionid"] = set_sessionId;
  data["visitorid"] = visitorId;

  data["navigatordetails"] = await ToGetUserInfoWithNavigator();

  data["fbcookie"] = {
    fbcookieeid: toCaptureFbcookieAndEid(),
    fbc: getFbcCookieValue(),
    fbp: getFbpCookieValue(),
  };

  data["urlparams"] = getUrlParams();
  data["cartid"] = toGetCartId();
  data["sessionstorageid"] = ToStoreSessionStorageId();

  data["currenturlparams"] = getCurrentUrlParams();

  data["isUtmParam"] = toGetUtmParam();
  data["customerInfo"] = customerInfo;
  data["pageLoad"] = pageLoad;

  return data;
};

const fetchGusidData = async (apiKey, userDetails) => {
  const url = `${baseUrl}/external/gusid?apiKey=${apiKey}`;
  try {
    const canvasData = getCanvasFingerprint();
    const userInfoWithNavigator = await navigatorDetails();
    const { userAgentInfo } = await ToGetUserInfoWithNavigator();

    const uniqueId =
      JSON.stringify(userInfoWithNavigator) + canvasData + userAgentInfo;
    const hashedUniqueId = hashString(uniqueId);
    if (!fingerprintId) {
      localStorage.setItem("__fingerprint_Id", JSON.stringify(hashedUniqueId));
      fingerprintId = hashedUniqueId;
    }

    const bodyData = {
      productId: productId,
      creationAt: getCurrentDateTime(),
      gusId: userDetails.visitorid,
      clickId: userDetails.sessionstorageid,
      fingerprint: hashedUniqueId,
    };

    if (!userDetails.sessionid) {
      userDetails.sessionid = await ToCheckIsReadyAndCheckSessionId();
    }

    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        sessionId: userDetails.sessionid,
      },
      body: JSON.stringify(bodyData),
    });
    localStorage.setItem("isGusidDataFetched", "true");
  } catch (error) {
    error && sendError(error, "/external/gusid");
    throw new Error("Error calling Gusid API:", error.message);
  }
};

const fetchInfoData = async (apiKey, userDetails, inputValues) => {
  const url = `${baseUrl}/external/info?apiKey=${apiKey}`;
  let lowerCaseInputValues = {};
  for (let key in inputValues) {
    if (inputValues.hasOwnProperty(key)) {
      let value = inputValues[key].toString().toLowerCase();
      lowerCaseInputValues[key] = value;
    }
  }

  if (!userDetails.sessionid) {
    userDetails.sessionid = await ToCheckIsReadyAndCheckSessionId();
  }

  let cart = null;
  const geolocation = userGeoLocation || (await getGeolocation());

  const { isUtmParam, sessionstorageid, ...otherValues } = userDetails;
  const bodyData = {
    productId: productId,
    creationAt: getCurrentDateTime(),
    clickId: sessionstorageid,
    jsonBody: {
      ...otherValues,
      geolocation: geolocation,
      cart: cart,
      setCart: setCart,
      setSubmit: setSubmit,
      setSession: setSession,
      fingerprint: fingerprintId,
      customerInfo: lowerCaseInputValues,
    },
  };
  if (setCart === 1) {
    if (isShopifySite()) {
      window.parent.postMessage(
        { eventType: "__trackocity-savecart_", bodyData: bodyData, url: url },
        "*"
      );
    }
  }
  if (isCartViewed === 1) {
    if (isShopifySite()) {
      window.parent.postMessage(
        { eventType: "__trackocity-savecart_", bodyData: bodyData, url: url },
        "*"
      );
      isCartViewed = 0;
      return;
    }
  }

  if (checkout_token) {
    bodyData.jsonBody.checkout_token = checkout_token;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        sessionId: userDetails.sessionid,
      },
      body: JSON.stringify(bodyData),
    });

    const responseData = await response.json();
    ShopifyEventUrl = null;
    checkout_token = null;
    return responseData;
  } catch (error) {
    ShopifyEventUrl = null;
    isAlreadyHandleClicked = false;
    checkout_token = null;
    console.log("Error calling Info API:", error.message);
    sendError(error, "/external/info");
  }
};

const handleEvent = async (doc = document) => {
  if (isAlreadyHandleClicked) return null;
  const inputValues = {};
  const processedInputs = new Set();

  const inputElements = Array.from(doc.querySelectorAll("input"));

  let inputTypeList = ["text", "email", "tel", "number"];

  inputElements.forEach((input) => {
    if (inputTypeList.includes(input.type)) {
      const inputValue = input.value.trim();
      const inputName = input.name.toLowerCase();
      const inputType = input.type.toLowerCase();
      const inputPlaceholder = input.placeholder.toLowerCase();
      const inputClass = input.className.toLowerCase();

      const fields = [inputName, inputType, inputPlaceholder, inputClass];

      const containsKeywordInFields = (fields, keywords) => {
        return fields.some((field) => inputContainsKeyword(field, keywords));
      };

      const containsPhoneKeyword = containsKeywordInFields(
        fields,
        phoneKeywords
      );
      const containsEmailKeyword = containsKeywordInFields(
        fields,
        emailKeywords
      );
      const containsNameKeyword = containsKeywordInFields(fields, nameKeywords);

      const cleanedValue = inputValue.replace(/[-,()_]/g, "");
      const trimmedVal = cleanedValue.split(" ").join("");

      const isPhoneNumber = phoneRegex.test(trimmedVal);
      const isEmailAddress = emailRegex.test(inputValue);
      const isName = nameRegex.test(inputValue);

      if (containsPhoneKeyword && isPhoneNumber) {
        inputValues["phone"] = trimmedVal;
        processedInputs.add(inputValue);
      }

      if (containsEmailKeyword && isEmailAddress) {
        inputValues["email"] = inputValue;
        processedInputs.add(inputValue);
      }

      if (containsNameKeyword && isName) {
        inputValues["name"] =
          inputValues.name && inputValues.name !== ("" || null)
            ? inputValues.name + " " + inputValue
            : inputValue;
        processedInputs.add(inputValue);
      }

      if (
        containsPhoneKeyword &&
        containsEmailKeyword &&
        !processedInputs.has(inputValue)
      ) {
        if (isEmailAddress) {
          inputValues["email"] = inputValue;
        } else if (isPhoneNumber) {
          inputValues["phone"] = trimmedVal;
        }
        processedInputs.add(inputValue);
      }

      if (
        containsPhoneKeyword &&
        containsNameKeyword &&
        !processedInputs.has(inputValue)
      ) {
        if (isName) {
          inputValues["name"] =
            inputValues.name && inputValues.name !== ("" || null)
              ? inputValues.name + " " + inputValue
              : inputValue;
        } else if (isPhoneNumber) {
          inputValues["phone"] = trimmedVal;
        }
        processedInputs.add(inputValue);
      }

      if (
        containsEmailKeyword &&
        containsNameKeyword &&
        !processedInputs.has(inputValue)
      ) {
        if (isEmailAddress) {
          inputValues["email"] = inputValue;
        } else if (isName) {
          inputValues["name"] =
            inputValues.name && inputValues.name !== ("" || null)
              ? inputValues.name + " " + inputValue
              : inputValue;
        }
        processedInputs.add(inputValue);
      }

      if (
        containsPhoneKeyword &&
        containsEmailKeyword &&
        containsNameKeyword &&
        !processedInputs.has(inputValue)
      ) {
        if (isEmailAddress) {
          inputValues["email"] = inputValue;
        } else if (isName) {
          inputValues["name"] =
            inputValues.name && inputValues.name !== ("" || null)
              ? inputValues.name + " " + inputValue
              : inputValue;
        } else if (isPhoneNumber) {
          inputValues["phone"] = trimmedVal;
        }
        processedInputs.add(inputValue);
      }
    }
  });

  try {
    const userDetails = await fetchData(inputValues);
    const apiKey = productId + userDetails.sessionstorageid;
    const hashedApiKey = hashString(apiKey);

    const isGusidDataFetched =
      localStorage.getItem("isGusidDataFetched") === "true";

    if (!isGusidDataFetched || !fingerprintId) {
      await fetchGusidData(hashedApiKey, userDetails);
    }

    if (!isEqual(inputValues) || callInfoFunction || pageLoad === 1) {
      await fetchInfoData(hashedApiKey, userDetails, inputValues);
      if (setSubmit === 1) setSubmit = 0;
      if (setCart === 1) setCart = 0;
      isAlreadyHandleClicked = false;
      callInfoFunction = false;
    }
  } catch (error) {
    if (setSubmit === 1) setSubmit = 0;
    if (setCart === 1) setCart = 0;
    sendError(error, "handleEvent function");
    console.log("Error handling event:", error.message);
  }
};

const inputContainsKeyword = (val, keywordList) => {
  return keywordList.some((keyword) => {
    const contains = val.toLowerCase().includes(keyword.toLowerCase())
      ? true
      : false;
    return contains;
  });
};

(async function () {
  async function runOnPageLoad() {
    pageLoad = 1;
    await fetchData();
    await handleEvent();
  }

  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    await runOnPageLoad();
  } else {
    document.addEventListener("DOMContentLoaded", async () => {
      await runOnPageLoad();
    });
  }

  document.addEventListener("change", function () {
    pageLoad = 0;
    handleEvent();
  });

  document.addEventListener("blur", function () {
    pageLoad = 0;
    handleEvent();
  });

  document.addEventListener("focusout", function () {
    pageLoad = 0;
    handleEvent();
  });

  document.addEventListener("formdata", function () {
    pageLoad = 0;
    handleEvent();
  });

  document.addEventListener("click", function (event) {
    pageLoad = 0;
    const elm = event.target;

    let targetedTags = ["BUTTON", "A", "SPAN", "DIV"];
    const submitBtns = elm.closest(
      'button[type="submit"],input[type="submit"]'
    );
    let targetedKeywords = ["submit"];

    const selector = targetedTags.join(",");

    const closestElement = elm.closest(selector);

    if (closestElement) {
      const text = closestElement.innerText.trim().toLowerCase();
      if (targetedKeywords.includes(text)) {
        callInfoFunction = true;
        setSubmit = 1;
        setCart = 1;
        handleEvent();
        isAlreadyHandleClicked = true;
      } else if (submitBtns) {
        callInfoFunction = true;
        setSubmit = 1;
        handleEvent();
        isAlreadyHandleClicked = true;
      } else if (elm.closest("BUTTON")) {
        let isLeadGenBtns = document.getElementById("__trackocity_lead_gen__");
        if (isLeadGenBtns) {
          callInfoFunction = true;
          setSubmit = 1;
          handleEvent();
          isAlreadyHandleClicked = true;
        }
      }
    }
  });

})();

export { callInfoDataFunction };
