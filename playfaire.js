
// ================= CESAR =================
// Chiffrement de César : décalage simple des lettres dans l'alphabet
function cesarEncrypt(text, shift) {
    let result = "";

    // Normalisation du décalage pour rester dans l'alphabet (0-25)
    shift = shift % 26;

    for (let i = 0; i < text.length; i++) {
        let char = text[i];

        // On ne chiffre que les lettres majuscules A-Z
        if (char.match(/[A-Z]/)) {
            let code = text.charCodeAt(i);

            // Application du décalage circulaire (A-Z)
            char = String.fromCharCode(
                ((code - 65 + shift + 26) % 26) + 65
            );
        }

        // Ajout du caractère (chiffré ou non)
        result += char;
    }

    return result;
}


// ================= VIGENERE =================
// Chiffrement de Vigenère : décalage basé sur une clé répétée
function vigenereEncrypt(text, key) {
    let result = "";
    let j = 0; // index pour parcourir la clé

    for (let i = 0; i < text.length; i++) {
        let char = text[i];

        if (char.match(/[A-Z]/)) {
            // Calcul du décalage selon la lettre de la clé
            let shift = key.charCodeAt(j % key.length) - 65;

            let code = text.charCodeAt(i) - 65;

            // Chiffrement avec décalage
            result += String.fromCharCode((code + shift) % 26 + 65);

            j++; // avancer dans la clé uniquement si lettre chiffrée
        } else {
            result += char; // conserver espaces et symboles
        }
    }
    return result;
}


// Déchiffrement de Vigenère (opération inverse)
function vigenereDecrypt(text, key) {
    let result = "";
    let j = 0;

    for (let i = 0; i < text.length; i++) {
        let char = text[i];

        if (char.match(/[A-Z]/)) {
            let shift = key.charCodeAt(j % key.length) - 65;
            let code = text.charCodeAt(i) - 65;

            // inversion du décalage
            result += String.fromCharCode((code - shift + 26) % 26 + 65);

            j++;
        } else {
            result += char;
        }
    }
    return result;
}


// ================= AUTOKEY =================
// Chiffrement Autokey : la clé est prolongée par le texte lui-même
function autokeyEncrypt(text, key) {
    key += text; // extension automatique de la clé
    let result = "";

    for (let i = 0; i < text.length; i++) {
        let shift = key.charCodeAt(i) - 65;
        let code = text.charCodeAt(i) - 65;

        // chiffrement par décalage dynamique
        result += String.fromCharCode((code + shift) % 26 + 65);
    }
    return result;
}


// Déchiffrement Autokey
function autokeyDecrypt(text, key) {
    let result = "";

    for (let i = 0; i < text.length; i++) {
        let shift;

        // Tant que la clé d'origine est utilisée
        if (i < key.length) {
            shift = key.charCodeAt(i) - 65;
        } else {
            // ensuite on utilise le texte déjà déchiffré
            shift = result.charCodeAt(i - key.length) - 65;
        }

        let code = text.charCodeAt(i) - 65;

        let decryptedChar = String.fromCharCode((code - shift + 26) % 26 + 65);

        result += decryptedChar;
    }
    return result;
}


// ================= PLAYFAIR =================
// Génère la matrice 5x5 utilisée pour le chiffrement Playfair
function generatePlayfairMatrix(key) {
    key = key.replace(/J/g, "I"); // I et J sont fusionnés
    let matrix = [];
    let used = new Set();

    // Ajout de la clé + alphabet sans J
    key += "ABCDEFGHIKLMNOPQRSTUVWXYZ";

    for (let char of key) {
        if (!used.has(char) && char.match(/[A-Z]/)) {
            matrix.push(char);
            used.add(char);
        }
    }

    // Transformation en matrice 5x5
    let grid = [];
    for (let i = 0; i < 5; i++) {
        grid.push(matrix.slice(i * 5, i * 5 + 5));
    }

    return grid;
}


// Préparation du texte pour Playfair (paires de lettres)
function prepareText(text) {
    text = text.replace(/J/g, "I").replace(/[^A-Z]/g, "");
    let result = "";

    for (let i = 0; i < text.length; i++) {
        let a = text[i];
        let b = text[i + 1];

        // si deux lettres identiques → insertion de X
        if (a === b) {
            result += a + "X";
        }
        // paire normale
        else if (b) {
            result += a + b;
            i++;
        }
        // dernière lettre seule
        else {
            result += a + "X";
        }
    }

    return result;
}


// Recherche position d’une lettre dans la matrice
function findPosition(matrix, char) {
    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
            if (matrix[i][j] === char) {
                return [i, j];
            }
        }
    }
}


// Chiffrement Playfair
function playfairEncrypt(text, key) {
    let matrix = generatePlayfairMatrix(key);
    text = prepareText(text);
    let result = "";

    for (let i = 0; i < text.length; i += 2) {
        let a = text[i];
        let b = text[i + 1];

        let [r1, c1] = findPosition(matrix, a);
        let [r2, c2] = findPosition(matrix, b);

        // même ligne → décalage à droite
        if (r1 === r2) {
            result += matrix[r1][(c1 + 1) % 5];
            result += matrix[r2][(c2 + 1) % 5];
        }
        // même colonne → décalage bas
        else if (c1 === c2) {
            result += matrix[(r1 + 1) % 5][c1];
            result += matrix[(r2 + 1) % 5][c2];
        }
        // rectangle → échange de colonnes
        else {
            result += matrix[r1][c2];
            result += matrix[r2][c1];
        }
    }

    return result;
}


// Déchiffrement Playfair
function playfairDecrypt(text, key) {
    let matrix = generatePlayfairMatrix(key);
    let result = "";

    for (let i = 0; i < text.length; i += 2) {
        let a = text[i];
        let b = text[i + 1];

        let [r1, c1] = findPosition(matrix, a);
        let [r2, c2] = findPosition(matrix, b);

        // même ligne → décalage à gauche
        if (r1 === r2) {
            result += matrix[r1][(c1 - 1 + 5) % 5];
            result += matrix[r2][(c2 - 1 + 5) % 5];
        }
        // même colonne → décalage haut
        else if (c1 === c2) {
            result += matrix[(r1 - 1 + 5) % 5][c1];
            result += matrix[(r2 - 1 + 5) % 5][c2];
        }
        // rectangle
        else {
            result += matrix[r1][c2];
            result += matrix[r2][c1];
        }
    }

    return result;
}


// ================= ACTIONS =================
// Fonction principale de chiffrement (interface utilisateur)
function encrypt() {
    let text = document.getElementById("message").value.toUpperCase();
    let key = document.getElementById("key").value.toUpperCase();
    let algo = document.getElementById("algo").value;
    let result = "";

    if (algo === "cesar") {
        result = cesarEncrypt(text, parseInt(key));
    } else if (algo === "vigenere") {
        result = vigenereEncrypt(text, key);
    } else if (algo === "autokey") {
        result = autokeyEncrypt(text, key);
    } else if (algo === "playfair") {
        result = playfairEncrypt(text, key);
    }

    document.getElementById("result").innerText = result;
}


// Fonction principale de déchiffrement (interface utilisateur)
function decrypt() {
    let text = document.getElementById("message").value.toUpperCase();
    let key = document.getElementById("key").value.toUpperCase();
    let algo = document.getElementById("algo").value;
    let result = "";

    if (algo === "cesar") {
        result = cesarEncrypt(text, -parseInt(key)); // inversion du décalage
    } else if (algo === "vigenere") {
        result = vigenereDecrypt(text, key);
    } else if (algo === "autokey") {
        result = autokeyDecrypt(text, key);
    } else if (algo === "playfair") {
        result = playfairDecrypt(text, key);
    }

    document.getElementById("result").innerText = result;
}