// =====================================================================
// COLE AQUI A CONFIGURAÇÃO DO SEU PROJETO FIREBASE
// Firebase → Configurações do projeto → Seus apps → app da Web → "Configuração"
// Copie só o objeto { ... } e coloque no lugar do null abaixo.
// Essas chaves não são secretas: quem protege os dados são as regras do Firestore.
// =====================================================================
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyC0kqbyI7XtYD7d5fuOhV_NcwTqjQVWMKw",
  authDomain: "programa-lqr-itabots.firebaseapp.com",
  projectId: "programa-lqr-itabots",
  storageBucket: "programa-lqr-itabots.firebasestorage.app",
  messagingSenderId: "253862791490",
  appId: "1:253862791490:web:b8c52057a5c24bbb7ca0db"
};

// E-mails Google dos técnicos (os mesmos que estão em firestore.rules).
window.TECNICOS = ["dan.sales26@gmail.com"];

// Exemplo de como fica depois de colar:
// window.FIREBASE_CONFIG = {
//   apiKey: "AIza...",
//   authDomain: "programa-lqr-itabots.firebaseapp.com",
//   projectId: "programa-lqr-itabots",
//   storageBucket: "programa-lqr-itabots.appspot.com",
//   messagingSenderId: "123456789",
//   appId: "1:123456789:web:abc123"
// };
