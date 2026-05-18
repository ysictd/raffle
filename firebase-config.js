/** Shared Firebase config — database URL must match Firebase Console → Realtime Database. */
window.RAFFLE_FIREBASE_CONFIG = {
    apiKey: "AIzaSyBOpFjJloTWNmyAusRi-HERGuNQxTp5gy8",
    authDomain: "raffle-a16f3.firebaseapp.com",
    databaseURL: "https://raffle-a16f3-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "raffle-a16f3",
    storageBucket: "raffle-a16f3.firebasestorage.app",
    messagingSenderId: "165469186781",
    appId: "1:165469186781:web:0f7186266555164009c934",
    measurementId: "G-ST76KRC3LH"
};

window.handleFirebaseError = function (context, err) {
    console.error('[Firebase]', context, err);
    var code = err && err.code ? err.code : '';
    var msg = err && err.message ? err.message : String(err);
    if (code === 'PERMISSION_DENIED' || /permission/i.test(msg)) {
        alert(
            'Firebase could not save (“' + context + '”).\n\n' +
            'Permission denied — Firebase Console → Realtime Database → Rules.\n' +
            'Publish database.rules.json from the raffle repo (drawResults + drawSession read/write).\n\n' +
            'Then hard-refresh and try again.'
        );
    } else {
        alert('Firebase could not save (“' + context + '”): ' + msg);
    }
};
