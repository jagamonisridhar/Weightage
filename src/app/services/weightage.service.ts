import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, takeUntil } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import ClientSideStorage from 'src/app/services/clientside-storage';

@Injectable({
  providedIn: 'root',
})
export class WeightageSharedService {

  constructor(private http: HttpClient) { }

  // let params = this.encriptParams(reqBody, 'post');

  getWeightage(apiConst: string) {
    return this.http
      .get(`https://test-nmwc.azurewebsites.net/api/${apiConst}`, {
        headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'GET', 'Content-Type': 'application/json' }),
      })
      .pipe(
        map((resp: any) => {
          resp = this.setAPIResponseObj(resp);
          return resp
            ? { status: true, data: resp }
            : { status: false, data: '' };
        })
      );
  }

  get(url: string){
    return this.http
      .get(url)
      .pipe(
        map((resp: any) => {
          resp = this.setAPIResponseObj(resp);
          return resp
            ? { status: true, data: resp }
            : { status: false, data: '' };
        })
      );
  }

  postWeightage(apiConst: string, reqBody: any) {
    let params = ClientSideStorage.encriptParams(reqBody, 'post');
    return this.http
    .post(`https://test-resezvizapi.azurewebsites.net/api/${apiConst}`, params, {
      headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json' }),
    })
    .pipe(
      map((resp: any) => {
        resp = this.setAPIResponseObj(resp);
        return resp
          ? { status: true, data: resp }
          : { status: false, data: '' };
      })
    );
    // return this.http
    //   .post(`https://test-nmwc.azurewebsites.net/api/${apiConst}`, reqBody, {
    //     headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json' }),
    //   })
    //   .pipe(
    //     map((resp: any) => {
    //       resp = this.setAPIResponseObj(resp);
    //       return resp
    //         ? { status: true, data: resp }
    //         : { status: false, data: '' };
    //     })
    //   );
  }

  postImageProcess(reqBody: any) {
    return this.http
      .post(`https://test-ezdoortools.azurewebsites.net/Home/ProcessSingleRecord`, reqBody, {
        headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json' }),
      })
      .pipe(
        map((resp: any) => {
          resp = this.setAPIResponseObj(resp);
          return resp
            ? { status: true, data: resp }
            : { status: false, data: '' };
        })
      );
  }

  post(reqBody: any) {
    
    return this.http
      .post(`https://test-ezdoortools.azurewebsites.net/Home/ProcessSingleRecord`, reqBody, {
        headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json' }),
      })
      .pipe(
        map((resp: any) => {
          resp = this.setAPIResponseObj(resp);
          return resp
            ? { status: true, data: resp }
            : { status: false, data: '' };
        })
      );
  }

   postAIData(reqBody: any) {
    let params = ClientSideStorage.encriptParams(reqBody, 'post');
    return this.http.post(`https://test-resezvizapi.azurewebsites.net/api/Door/GetDoorConfigDataByAI`, params, {
      headers: new HttpHeaders({ 'Access-Control-Allow-Methods': 'POST', 'Content-Type': 'application/json' }),
    }).pipe(
      map((resp: any) => {
        resp = this.setAPIResponseObj(resp);
        return resp
          ? { status: true, data: resp }
          : { status: false, data: '' };
      })
    );
  }

  encriptParams(params: any, type?: any) {
    let obj;
    if (type == 'post') {
      obj = this.encryptUsingAES256(JSON.stringify(params));
    } else {
      obj = this.encryptUsingAES256(params);
    }
    return obj;
  }

  encryptUsingAES256(text: any): any {
    let key = CryptoJS.enc.Utf8.parse('8080808080808080'), iv;
    iv = CryptoJS.enc.Utf8.parse('8080808080808080');
    var encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(text), key, {
        keySize: 128 / 8,
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    let encoded = encodeURIComponent(encrypted.toString());
    return encoded.toString();
  }

  setAPIResponseObj(res: any) {
    let _clone = JSON.parse(JSON.stringify(res));
    if (_clone) {
      let respValue = _clone?.data ? _clone?.data : _clone?.items ? _clone?.items : _clone?.value?.items ? _clone?.value?.items : _clone?.value ? _clone?.value : _clone || '';
      res = {
        'value': respValue,
        'status': respValue ? 'Success' : '',
        'statusCode': respValue ? 200 : 204,
        'pageNumber': _clone?.pageNumber || 1,
        'pageSize': _clone?.pageSize || 50,
        'totalCount': _clone?.totalCount || 0
      }
      if (res && res.value?.items === null) {
        res.value = res.value?.items;
      } else {
        res.value = res.value;
      }
      return res;
    }
    return _clone;
  }

}
