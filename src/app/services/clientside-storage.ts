import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

export default class ClientSideStorage {
  private static salt = CryptoJS.enc.Utf8.parse(environment.Salt_Key).toString().trim();
  private static iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key).toString().trim();

  static save(key: string, value: any, persist = false) {
    if (typeof value !== 'string') {
      value = JSON.stringify(value);
    }
    if (typeof(Storage) !== 'undefined') {
      value = CryptoJS.AES.encrypt(
        value,
        this.salt.toString().trim(),
        { keySize: 16, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7}
      );
      if (persist) {
        localStorage.setItem(key, value);
      } else {
        localStorage.setItem(key, value);
      }
    } else {
      console.log('Unable to save data in the HTML5 local storage.  Some data may be lost.');
    }
  }

  // static retrieve(key: string)  {
  //   if (typeof(Storage) !== 'undefined') {
  //     const value = localStorage.getItem(key);
  //     if( value === null) {
  //       return null;
  //     } else {
  //       return CryptoJS.AES.decrypt(
  //         value,
  //         this.salt,
  //         { keySize: 16, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7}
  //       ).toString(CryptoJS.enc.Utf8);
  //     }
  //   } else {
  //     console.log('Unable to save data in the HTML5 local storage.  Some data may be lost.');
  //   }
  // }

  static clear(key: string) {
    if (typeof(Storage) !== 'undefined') {
      localStorage.removeItem(key);
    } else {
      console.log('Unable to save data in the HTML5 local storage.  Some data may be lost.');
    }
  }

  static clearAllLocalStorage() {
    if (typeof(Storage) !== 'undefined') {
      localStorage.clear();
    } else {
      console.log('Local Storage is not valid.');
    }
  }

  static displayAllLocalStorage() {
    for (let i = 0; i < localStorage.length; i++) {
      let key: any = localStorage.key(i);
      let value = localStorage.getItem(key);
      console.log(key, value);
    }
  }

  static encryptUsingAES256(text: any): any {
    let key = CryptoJS.enc.Utf8.parse(environment.Salt_Key), iv;
    iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key);
    var encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(text), key, {
        keySize: 128 / 8,
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    let encoded = encodeURIComponent(encrypted.toString());
    return encoded.toString();
  }
  static decryptUsingAES256(decString: any) {
      let key = CryptoJS.enc.Utf8.parse(environment.Salt_Key), iv;
      iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key);
      var decrypted = CryptoJS.AES.decrypt(decString, key, {
          keySize: 128 / 8,
          iv: iv,
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
      });
      return decrypted.toString(CryptoJS.enc.Utf8);
  }

  // public static decryptDeepLinkString(encryptedText: any){
  //   let key = CryptoJS.enc.Utf8.parse(environment.DeepLinkDecryptKey);
  //   let iv  = CryptoJS.enc.Utf8.parse(environment.DeepLinkDecryptKey);
  //   let decodedStr = decodeURIComponent(encryptedText);
  //   let decryptedFromText = CryptoJS.AES.decrypt(encryptedText.toString(), key, {      
  //     iv: iv,
  //     mode: CryptoJS.mode.CBC,
  //     padding: CryptoJS.pad.Pkcs7
  //   });
  //   return (decryptedFromText.toString(CryptoJS.enc.Utf8));
  // }

  // static encryptData(item) {
  //   const saltkey = CryptoJS.enc.Utf8.parse(environment.Salt_Key),
  //   iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key),
  //   encryptedC1 = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(JSON.stringify(item)), saltkey,
  //     {
  //       keySize: 128 / 8,
  //       iv: iv,
  //       mode: CryptoJS.mode.CBC,
  //       padding: CryptoJS.pad.Pkcs7
  //     });
  //     return encryptedC1.toString();
  // }

  public static encryptUserName(name: string) {
    let saltkey = CryptoJS.enc.Utf8.parse(environment.Salt_Key);
    let iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key);
    let encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(name), saltkey,
        {
            keySize: 128 / 8,
            iv: iv,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });
    return encrypted.toString();
  }

  // static decryptData(item) {
  //     var saltkey = CryptoJS.enc.Utf8.parse(environment.Salt_Key);
  //       var iv = CryptoJS.enc.Utf8.parse(environment.Iv_Key);
  //       var DecryptAuthToken = CryptoJS.AES.decrypt(item.toString(),
  //           saltkey,
  //           {
  //               keySize: 128 / 8,
  //               iv: iv,
  //               mode: CryptoJS.mode.CBC,
  //               padding: CryptoJS.pad.Pkcs7
  //           });

  //       return DecryptAuthToken.toString(CryptoJS.enc.Utf8);
  // }

  public static encriptParams(params: any, type: any) {
    let obj;
    if (type == 'post') {
      obj = ClientSideStorage.encryptUsingAES256(JSON.stringify(params));
    } else {
      obj = ClientSideStorage.encryptUsingAES256(params);
    }
    return obj;
  }

}
