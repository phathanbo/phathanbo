/**
 * Firebase Initialization and Configuration
 * Shared across PHATHANBO learning center pages
 */
const firebaseConfig = {
    apiKey: "AIzaSyDjeYsWA0djxLROjNQgITFMFBSbzTqW-zQ",
    authDomain: "phathanbo-93540.firebaseapp.com",
    projectId: "phathanbo-93540",
    storageBucket: "phathanbo-93540.firebasestorage.app",
    messagingSenderId: "877506658684",
    appId: "1:877506658684:web:60641c0703385d38ee64f9",
    measurementId: "G-H4NPZJCP4H"
};

let db = null;
let auth = null;
try {
    if (typeof firebase !== 'undefined') {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        db = firebase.firestore();
        if (typeof firebase.auth === 'function') {
            auth = firebase.auth();
        }
        if (typeof firebase.analytics === 'function') {
            firebase.analytics();
        }
    }
} catch (e) {
    console.warn("Firebase initialization warning:", e);
}
