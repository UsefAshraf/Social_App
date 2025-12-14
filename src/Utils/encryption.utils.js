import CryptoJS from "crypto-js";


export const Encryption = async ({value,secretKey} = {}) => {
    return await CryptoJS.AES.encrypt(JSON.stringify(value),secretKey).toString();
}

export const Decryption = async ({ciphertext,secretKey} = {}) => {
    return await CryptoJS.AES.decrypt(ciphertext.toString(), secretKey).toString(CryptoJS.enc.Utf8)
}
