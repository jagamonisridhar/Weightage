import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { WeightageSharedService } from 'src/app/services/weightage.service';
import { ToastrService } from 'ngx-toastr';
import { Toast } from 'bootstrap';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-weightage',
  templateUrl: './weightage.component.html',
  styleUrls: ['./weightage.component.scss']
})
export class WeightageComponent implements OnInit {

  title = 'ezdoor-weightage';
  doorType: string = 'Double';
  doorLooksData: any;
  clickGenAIDoorConfigRes: any;
  extractedImage: any;
  isUploadFlow: boolean = false;
  uploadedBlobImageURL: any;
  uploadedBlobImage: any;
  uploadedImage: any;
  saveBlobImage: any;
  file: any;
  isLoading: boolean = false;
  isWeightageCanUpdate: boolean = false;
  weightageList: any;
  reader: any;
  
  toastMessage = 'Success!';
  @ViewChild('toastElement') toastElement!: ElementRef;
  private weightageUpdateSubject = new Subject<{ value: any, item: any, index: number }>();

  aiProcessedExcelData: any = [];
  searchText: string = '';
  isImageUploadFlow = false;

  weightageNames = [
    {
      'name': 'w_Collection',
      'displayName': 'Collection',
      'lookKeyName' : 'productName',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'doorType',
      'displayName': 'Door Size',
      'lookKeyName' : 'doorType',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'w_Design',
      'displayName': 'Design',
      'lookKeyName' : 'design',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'w_BaseColor',
      'displayName': 'Base Color',
      'lookKeyName' : 'colorName',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'Overlay Color',
      'displayName': 'Overlay Color',
      'lookKeyName' : '',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'w_TopSection',
      'displayName': 'TopSection',
      'lookKeyName' : 'topSectionName',
      'value': ''
    },
    {
      'name': 'w_Handle',
      'displayName': 'Handle',
      'lookKeyName' : 'handleName',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'w_Hinge',
      'displayName': 'Hinge',
      'lookKeyName' : 'hingeName',
      'value': '',
      'weightage' : 0
    },
    {
      'name': 'w_StepPlate',
      'displayName': 'Step-plate',
      'lookKeyName' : 'stepPlateName',
      'value': '',
      'weightage' : 0
    }
  ]

  imageFolderNames = [
    {
      prodName : 'Avante',
      folderName : 'Avante'
    },
    {
      prodName : 'Canyon Ridge® Elements',
      folderName : 'Canyon Ridge Elements'
    },
    {
      prodName : 'VertiStack&#174; Avante&#174;',
      folderName : 'VertiStack Avante'
    },
    {
      prodName : 'Classic™ Steel - Premium Series',
      folderName : 'Classic Steel - Premium Series'
    },
    {
      prodName : 'Modern Steel',
      folderName : 'Modern Steel'
    },
    {
      prodName : 'Coachman',
      folderName : 'Coachman'
    }    
  ]

  jsonApiCnt = 0;
  doorLooksApiCnt = 0;
  processedRespData: any = [];
  loaderLabel = '';

  constructor(
    public weightageService: WeightageSharedService,
    public toastr: ToastrService,
  ) {
    this.weightageUpdateSubject.pipe(
      debounceTime(1),
      distinctUntilChanged((prev, curr) => prev.value === curr.value && prev.index === curr.index)
    ).subscribe(({ value, item, index }) => {
      this.weightageList?.forEach((element: any, j: any) => {
        if (index === j && item === element?.parameter) {
          element.weightage = value === '' ? element.weightage : value;
        }
      });
      const sumOfWeightage = this.getSumOfWeightage();
      if (sumOfWeightage < 100) {
        this.isWeightageCanUpdate = false;
        this.showToast('Total sum of weightage should not be less than 100. Now the total is ' + sumOfWeightage, 'danger');
      } else if (sumOfWeightage > 100) {
        this.isWeightageCanUpdate = false;
        this.showToast('Total sum of weightage should not be more than or equal to 100. Now the total is ' + sumOfWeightage, 'danger');
      } else if (sumOfWeightage == 100) {
        this.isWeightageCanUpdate = true;
        this.showToast('Total sum of weightage is now equal to 100. Please save. Now the total is ' + sumOfWeightage, 'success');
      }
    });
  }

  ngOnInit(): void {
    this.getWeightage();
    let swidthObj = {
      widthFt: 16,
      widthIn: 8,
    }, doorSize = this.checkDoorSize(swidthObj);
    this.doorType = doorSize;
    this.doorLooksData?.forEach((element: any) => {
      element['productName'] = this.removeJunkChar(element['productName']);
      element['item_Thumbnail'] = 'https://test-mydoorcdn.clopay.com/EZVIZ/HomeImages/' + element['item_Thumbnail']?.replace('.png', '.webp')?.toLocaleUpperCase();
      element.checked = false;
    });
  }

  //Step 1
  getAIProcessedExcelData(inputText: any) {
    this.isLoading = true;
    this.processedRespData = [];
    this.jsonApiCnt = 0;
    this.doorLooksApiCnt = 0;
    this.loaderLabel = '';
    this.searchText = inputText.toLowerCase();
    this.aiProcessedExcelData = [];
    this.isImageUploadFlow = false;
    this.weightageService.getWeightage(`Door/GetAIProcessedData?imageSet=${inputText.toLowerCase()}`).subscribe((res: any) => {
      if (res && res.data['value']) {
        this.loaderLabel = 'Found ' + res.data['value'].length + ' AI processed records.';
        this.getAIProcessedDoorsJSON(JSON.parse(JSON.stringify(res.data['value'][0])), JSON.parse(JSON.stringify(res.data['value'])));        
      }
    }, (error) => {
      console.error("Error:", error);
      this.isLoading = false;
    });
  }

  enterKeySearch(evt: any) {
    if (evt.keyCode == 13) {
      this.searchText = evt.currentTarget.value.toLowerCase();
      this.getAIProcessedExcelData(this.searchText);
    }
  }

  //Step 2
  getAIProcessedDoorsJSON(dObj: any, dataObj: any) {
      let path = dObj.json_path;
      if (window.location.hostname == 'localhost') {
        path = dObj.json_path.replace('https://test-mydoorcdn.clopay.com', '/api');
      } else {
        path = dObj.json_path.replace('https://test-mydoorcdn.clopay.com', 'https://sacdndevtesteastus01.z13.web.core.windows.net');        
      }
      this.weightageService.get(path).subscribe((resp: any) => {
        if (resp && resp.data['value']) {
          this.loaderLabel = (!this.isImageUploadFlow) ? 'Fetched ' + this.jsonApiCnt + ' JSON records out of ' + dataObj.length + ' AI processed records.' : '';
          if(resp?.data['value']?.error_code){
            dObj.jsonData = [];
            dObj.configDetails = resp?.data['value']?.message;
            dObj.extractedData = [];
            dObj.extractedImage = '';
            dObj.doorType = '';
          } else {
            dObj.jsonData = resp.data['value'];
            dObj.configDetails = (dObj?.jsonData?.door_details) ? this.setDoorConfigurationObj([dObj.jsonData.door_details[0]]) : dObj.jsonData.message;
            dObj.extractedData = (dObj?.jsonData?.door_details) ? this.setOneDoorConfigurationObj(dObj.jsonData.door_details[0]) : [];
            dObj.extractedImage = (dObj?.jsonData?.door_details) ? dObj?.jsonData?.door_details[0]?.extracted_image : '';   
            dObj.doorType = (dObj?.jsonData?.door_details) ? dObj?.jsonData?.door_details[0]?.configurations.find((x: any) => x.configuration == "DoorType").value : '';
            //dObj.multiConfigDetails = (dObj?.jsonData?.door_details) ? this.setMultiDoorConfigurationObj([dObj.jsonData.door_details[0]], dObj) : dObj.jsonData.message;
          }
          this.processedRespData[this.jsonApiCnt] = [];
          this.processedRespData[this.jsonApiCnt] = dObj;
          this.jsonApiCnt++;
          if(dataObj[this.jsonApiCnt]){            
            this.getAIProcessedDoorsJSON(dataObj[this.jsonApiCnt], dataObj);
            //this.getAILooks(this.processedRespData[0]);
          } else {
            this.getAILooks(this.processedRespData[0]);
          }
        }
      }, (error) => {
        console.error("Error:", error);
        this.isLoading = false;
      });
  }

  setMultiDoorConfigurationObj(doorDetails: any, extractedDataObj: any) {
    let str = '';
    doorDetails.forEach((dObj: any, dIdx: any) => {
      dObj.multi_configurations.forEach((cObj: any, cIdx: any) => {
        if(cObj.value){
          if(Object.keys(cObj.value).length){
            for (let fv = 0; fv < cObj.value.length; fv++) {
              extractedDataObj.extractedData.find((x: any) => x.displayName == cObj.configuration).value += ' | ' + this.removeJunkChar(cObj.value[fv][0]);
            }
          }
        }
      });
    });
  }

  refreshImages(evt : any, item: any, index_1: number, index_2: number){
    this.isLoading = true;
    this.loaderLabel = 'Image re-generating...';
    let payload = {
      Id: item.recommendationLooks[index_2].item_ID,
      IsImageGenerated: 0,
      ProductId: item.recommendationLooks[index_2].productID
    }
    const now = new Date();
    const uniqueNumber = now.getTime();    
    this.weightageService.post( payload).subscribe((resp: any) => {
      if (resp?.data?.value) {
        this.loaderLabel = '';
        this.isLoading = false;
        let _urlPath = item.recommendationLooks[index_2].item_Thumbnail.replace('https://test-mydoorcdn.clopay.com/', 'https://sacdndevtesteastus01.z13.web.core.windows.net/');
        this.aiProcessedExcelData[index_1].recommendationLooks[index_2].item_Thumbnail = '';
        this.aiProcessedExcelData[index_1].recommendationLooks[index_2].item_Thumbnail = _urlPath + '?i=' + uniqueNumber;        
      }
    });
  }

  openUploadImage(image:any){
    if(image.uploaded_Image_url.indexOf('base64') == -1){
      window.open(image.uploaded_Image_url, '_blank');
    } else {
      const base64Image = image.uploaded_Image_url;
      const newTab = window.open();
      if (newTab) {
        newTab.document.write(`<img src="${base64Image}" alt="Base64 Image"/>`);
        newTab.document.title = "AI Extracted Base64 Image";
      } else {
        alert("Popup blocked. Please allow popups for this website.");
      }
    }
  }

  openExtractedImage(image: any){
    const base64Image = "data:image/png;base64," + image.extractedImage;
    const newTab = window.open();
    if (newTab) {
      newTab.document.write(`<img src="${base64Image}" alt="Base64 Image"/>`);
      newTab.document.title = "AI Extracted Base64 Image";
    } else {
      alert("Popup blocked. Please allow popups for this website.");
    }    
  }

  openLookImage(image: any){
    window.open(image.item_Thumbnail, '_blank');
    // const base64Image = image.item_Thumbnail;
    // const newTab = window.open();
    // if (newTab) {
    //   newTab.document.write(`<img src="${base64Image}" alt="Base64 Image"/>`);
    //   newTab.document.title = "Look Image";
    // } else {
    //   alert("Popup blocked. Please allow popups for this website.");
    // } 
  }

  imageLoadError(evt: any){
    let imgNa = evt.target.src.split('/')[evt.target.src.split('/').length - 1];
    evt.target.src = 'https://test-mydoorcdn.clopay.com/EZVIZ/HomeImages/' + imgNa;
  }

  setOneDoorConfigurationObj(doorDetails: any) {
    let weigObj = JSON.parse(JSON.stringify(this.weightageNames));    
    doorDetails?.configurations.forEach((cObj: any, cIdx: any) => {
      weigObj.forEach((wObj: any, wIdx: any) => {
        if (wObj.displayName == cObj.configuration) {
          wObj.value = this.removeJunkChar(cObj.value);
        } else if(wObj.displayName == 'Door Size' && cObj.configuration == 'DoorType'){
          wObj.value = this.removeJunkChar(cObj.value);
        }
      });
    });    
    return weigObj;
  }

  setDoorConfigurationObj(doorDetails: any) {
    let str = '';
    doorDetails.forEach((dObj: any, dIdx: any) => {
      str += '\nDoor - ' + (dIdx + 1) + '\n\n';
      dObj.configurations.forEach((cObj: any, cIdx: any) => {
        str += this.removeJunkChar(cObj.configuration) + ' - ' + this.removeJunkChar(cObj.value) + '\n';
      });
    });
    return str;
  }

  uploadImage(evt: any){
    this.isImageUploadFlow = false;
    const file = evt.target.files[0];
    let that = this;
    this.reader = new FileReader();
    this.reader.onload = (event: any) => {
      var image = new Image();
      image.src = event.target.result;
      image.onload = async function (img: any) {
        that.isImageUploadFlow = true;
        const binary = atob(img.currentTarget['src']?.split(',')[1]);
          const binaryArray = [];
          for (let i = 0; i < binary.length; i++) {
            binaryArray.push(binary.charCodeAt(i));
          }
          let uploadedBlobImage = new Blob([new Uint8Array(binaryArray)], {
            type: 'image/jpg'
          });
          that.saveBlobImage = URL.createObjectURL(uploadedBlobImage);
          that.getBlobFromObjectURL(that.saveBlobImage).then((blob: any) => {            
            let uploadedBlobImage = blob;
            const uploadedImageFormData = new FormData();
            uploadedImageFormData.append('file', blob);
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onload = () => {
              let base64Image = reader.result as string;
              base64Image = base64Image.split(',')[1];
              let payload = {
                imageBase64: base64Image
              };              
              that.getDoorConfigByAIAPI(payload);
            }
          }).catch((error) => {
            console.error("Error:", error);
          });
        that.reader = null;
      };
      image.onerror = function () {
        console.error('Image failed to load:', image.src);
      };
    };
    this.reader.readAsDataURL(evt.target.files[0]);
  }

  async getBlobFromObjectURL(objectURL: any) {
    const response = await fetch(objectURL);
    if (!response.ok) {
      throw new Error(`Failed to fetch Blob: ${response.statusText}`);
    }
    return response.blob();
  }

  removeDuplicatesArr<T>(arr: T[]): T[] {
    return Array.from(new Set(arr));
  }

  checkDuplicates = (arr: any[]): boolean => {
    return new Set(arr).size !== arr.length;
  };

  getAILooks(processedData: any) {
    let multiCinfigArr: any[] = [];
    let currentDTypeArr: any = [];
    if (processedData && Object.keys(processedData)?.length > 0) {
      //processedData.forEach((pObj: any, pIdx: any) => {
        multiCinfigArr[0] = [];
        processedData?.jsonData?.door_details?.forEach((dObj: any, dIdx: any) => {
          if(dIdx == 0){
            multiCinfigArr[0][dIdx] = [];
            dObj?.configurations?.forEach((eleObj: any, eleIdx: any) => {
              if (!multiCinfigArr[0][dIdx][eleObj?.configuration]) {
                multiCinfigArr[0][dIdx][eleObj?.configuration] = [];
                if (eleObj?.value != '') {
                  multiCinfigArr[0][dIdx][eleObj?.configuration].push(eleObj?.value);
                }
              }
            });          
            // dObj.multi_configurations.forEach((eleObj: any, eleIdx: any) => {
            //   if (eleObj?.value != '') {
            //     eleObj?.value?.forEach((vObj: any, vIdx: any) => {
            //       if (vIdx == 0 && multiCinfigArr[0][0][eleObj?.configuration]?.length) {
            //         multiCinfigArr[0][0][eleObj?.configuration].push(vObj[0]);
            //       }
            //     });
            //   }
            // });
          }
        });
      //});

      
      processedData?.jsonData?.door_details?.forEach((dObj: any, dIdx: any) => {        
        dObj?.configurations?.forEach((eleObj: any, eleIdx: any) => {          
          if(eleObj?.configuration == 'DoorType'){
            currentDTypeArr.push(eleObj.value);
          }          
        });        
      });
    }


    let arr = this.removeDuplicatesArr(currentDTypeArr);
    let checkDup = this.checkDuplicates(currentDTypeArr);
    let dType = arr.join('|');

    multiCinfigArr.forEach((mObj, mIdx) => {
      let payload = {
        ZipCode: '45040',
        DoorType: (mObj[0]) ? mObj[0].DoorType[0] : '', //this.returnConfigDataForAI(mObj, 'DoorType'),
        PRODUCTNAME: this.returnConfigDataForAI(mObj, 'Collection'),
        DESIGN: this.returnConfigDataForAI(mObj, 'Design'),
        CLADDINGOVERLAY: '',
        COLOR: this.returnConfigDataForAI(mObj, 'Base Color'),
        OVERLAYCOLOR: this.returnConfigDataForAI(mObj, 'Overlay Color'),
        LOUVEREDCOLOR: '',
        TOPSECTION: this.returnConfigDataForAI(mObj, 'TopSection'),
        GLASSTYPE: '',
        GLASSSECTION: '',
        HANDLE: this.returnConfigDataForAI(mObj, 'Handle'),
        HINGE: this.returnConfigDataForAI(mObj, 'Hinge'),
        STEPPLATE: this.returnConfigDataForAI(mObj, 'Step-plate'),
        WITHAI: true
      }
      //console.log('multi-config-payload----', payload);     
      //https://test-nmwc.azurewebsites.net/api/Door/GetDoorLooksWithAI 
      this.weightageService.postWeightage('Looks/GetDoorLooksWithAI', payload).subscribe((resp: any) => {
        if (resp?.data?.value) {
          this.loaderLabel = (!this.isImageUploadFlow) ? 'Fetched ' + this.doorLooksApiCnt + ' nearest looks records out of ' + this.processedRespData.length + ' AI processed records.' : '';
          if(Object.keys(resp?.data?.value).length){
            resp?.data?.value?.forEach((data: any, i: any) => {
              if(data.isAILook){              
                data.checked = i == 0 ? true : false;
                data['productName'] = this.removeJunkChar(data['productName']);
                //data['item_Thumbnail'] = 'https://test-mydoorcdn.clopay.com/EZVIZ/HomeImages/' + data['item_Thumbnail'].replace('.png', '.webp').toLocaleUpperCase();
                let fName = this.imageFolderNames.find((x) => x.prodName == data.productName);
                data['item_Thumbnail'] = (data['item_Thumbnail'] == '') ? data['code'] + '.WEBP' : data['item_Thumbnail'];
                data['item_Thumbnail'] = (data.isAILook && data?.displayOrder == 10000) ? 'https://test-mydoorcdn.clopay.com/EZVIZ/AIImages/' + (fName?.folderName || data?.productName) + '/' + data['item_Thumbnail']?.replace('.png', '.webp')?.toLocaleUpperCase() :  'https://test-mydoorcdn.clopay.com/EZVIZ/HomeImages/' + data['item_Thumbnail'].replace('.png', '.webp').toLocaleUpperCase();
                data['matchpercentage'] = data['matchpercentage'] ? data['matchpercentage'] : false;
                let weigObj = JSON.parse(JSON.stringify(this.weightageNames));
                weigObj.forEach((wObj: any, wIdx: any) => {
                  if (data[wObj.lookKeyName]) {
                    wObj.value = this.removeJunkChar(data[wObj.lookKeyName]);
                    wObj.weightage = (wObj.displayName == "Door Size")? '' : data[wObj.name];
                  }
                });
                data.lookWeightages = weigObj;
              }
            });
            //processedData[mIdx].recommendationLooks = resp?.data?.value;
            processedData.recommendationLooks = resp?.data?.value;
            if(processedData.isNewUpload){
              this.aiProcessedExcelData.unshift(JSON.parse(JSON.stringify(processedData)));
            } else {
              this.aiProcessedExcelData[this.doorLooksApiCnt] = JSON.parse(JSON.stringify(processedData));
            }            
            this.doorLooksApiCnt++;
            if(this.processedRespData[this.doorLooksApiCnt]){
              this.getAILooks(this.processedRespData[this.doorLooksApiCnt]);
            } else {
              this.isLoading = false;
            }
          } else {
            processedData.recommendationLooks = [];
            this.aiProcessedExcelData[this.doorLooksApiCnt] = JSON.parse(JSON.stringify(processedData));
            this.doorLooksApiCnt++;
            if(this.processedRespData[this.doorLooksApiCnt]){
              this.getAILooks(this.processedRespData[this.doorLooksApiCnt]);
            } else {
              this.isLoading = false;
            }
          }          
        } else {
          processedData.recommendationLooks = [];
          this.aiProcessedExcelData[this.doorLooksApiCnt] = JSON.parse(JSON.stringify(processedData));
          this.doorLooksApiCnt++;
          if(this.processedRespData[this.doorLooksApiCnt]){
            this.getAILooks(this.processedRespData[this.doorLooksApiCnt]);
          } else {
            this.isLoading = false;
          }
        }
      }, (error: any) => {
        console.error("Error:", error);
        this.isLoading = false;
      });
    });
  }

  getDoorConfigByAIAPI(payload: any) {
    this.isLoading = true;
    this.weightageService.postAIData(payload).subscribe((res: any) => {
      if (res && res.data['value']) {
        this.isLoading = false;
        res.data['value'] = (typeof (res.data['value']) == 'string') ? JSON.parse(res.data['value']) : res.data['value'];
        if (res.data['value']?.door_details) {
          if (Object.keys(res.data['value'].door_details).length) {
            this.clickGenAIDoorConfigRes = res.data['value'];
            this.extractedImage = this.clickGenAIDoorConfigRes;
            this.extractedImage?.door_details?.forEach((data: any) => {
              data['extracted_image'] = `data:image/png;base64,${data.extracted_image}`;
            });
            //this.isUploadFlow = true;
            //this.uploadedBlobImageURL = URL.createObjectURL(this.uploadedBlobImage);
            let dObj = {
              jsonData : '',
              configDetails : '',
              extractedData : '',
              extractedImage : '',
              doorType: '',
              uploaded_Image_url : '',
              isNewUpload : true
            }
            dObj.jsonData = res.data['value'];
            dObj.configDetails = (res.data['value']?.door_details) ? this.setDoorConfigurationObj([res.data['value'].door_details[0]]) : res.data['value'].message;
            dObj.extractedData = (res.data['value'].door_details) ? this.setOneDoorConfigurationObj(res.data['value'].door_details[0]) : [];
            dObj.extractedImage = (res.data['value']?.door_details) ? res.data['value']?.door_details[0]?.extracted_image.split(',')[1] : '';   
            dObj.doorType = (res.data['value']?.door_details) ? res.data['value']?.door_details[0]?.configurations.find((x: any) => x.configuration == "DoorType").value : '';
            dObj.uploaded_Image_url = `data:image/png;base64,${payload.imageBase64}`;
            this.getAILooks(dObj);
          }
        }
      }
    }, (error) => {
      console.error("Error:", error);
      this.isLoading = false;
    });
  }

  openDoorJSONObj(evt: any, item: any){
    const jsonString = JSON.stringify(item.jsonData.door_details, null, 2); // Pretty-print with indentation
    const newWindow = window.open() || null; // Open a new window
    newWindow?.document.write(`<pre>${jsonString}</pre>`); // Write the JSON inside a <pre> tag
    newWindow?.document.close(); // Finish writing to the document
  }

  // getDoorConfigByAIAPI(payload: any) {
  //   this.isLoading = true;
  //   return this.weightageService.getWeightage(`Door/GetAIProcessedData?imageSet=${payload}`).subscribe((res: any) => {
  //     if (res && res.data['value']) {
  //       this.isLoading = false;
  //       res.data['value'] = (typeof (res.data['value']) == 'string') ? JSON.parse(res.data['value']) : res.data['value'];
  //       if (res.data['value']?.door_details) {
  //         if (Object.keys(res.data['value'].door_details).length) {
  //           this.clickGenAIDoorConfigRes = res.data['value'];
  //           this.extractedImage = this.clickGenAIDoorConfigRes;
  //           this.extractedImage?.door_details?.forEach((data: any) => {
  //             data['extracted_image'] = `data:image/png;base64,${data.extracted_image}`;
  //           });
  //           this.isUploadFlow = true;
  //           this.uploadedBlobImageURL = URL.createObjectURL(this.uploadedBlobImage);
  //           // this.getAILooks();
  //         }
  //       }
  //     }
  //   }, (error) => {
  //     console.error("Error:", error);
  //     this.isLoading = false;
  //   });
  // }

  reSizeBase64Image(src: any, new_W: any, new_H: any) {
    return new Promise((res, rej) => {
      let img = new Image();
      img.src = src;
      img.onload = () => {
        let elem = document.createElement('canvas');
        elem.width = new_W;
        elem.height = new_H;
        let ctx: any = elem.getContext('2d');
        ctx.drawImage(img, 0, 0, new_W, new_H);
        const data = ctx.canvas.toDataURL();
        res(data);
      }
      img.onerror = error => rej(error);
    });
  }


  removeJunkChar(originalStr: any) {
    if (originalStr) {
      let _text = originalStr.toString();
      let dynamicDiv = document.createElement('div');
      dynamicDiv.innerHTML = _text;
      return dynamicDiv.innerText.trim();
    }
    return originalStr ? originalStr.trim() : '';
  }

  checkDoorSize(obj: { widthFt: any; widthIn: any; windcode?: any; }) {
    let doorSize = 1;
    let doorInch = Number(obj.widthFt) * 12 + Number(obj.widthIn);
    if (doorInch > 120) {
      doorSize = 2;
    }
    if (obj.windcode) {
      let windcode = Number(obj.windcode.slice(1));
      if (doorInch > 108 && windcode > 0) {
        doorSize = 2;
      }
    }
    this.doorType = (doorSize == 1) ? 'Single' : 'Double';
    return this.doorType;
  }

  returnConfigDataForAI(dataObj: any, dataVal: any) {
    let data = dataObj.map((item: any) => item[dataVal]);
    let distinctElements = [...new Set(data)];
    let str =  distinctElements.join('|');
    return str?.replaceAll(',', '|') || distinctElements.join('|')
  }



  getWeightage() {
    this.isLoading = true;
    this.weightageService.getWeightage('Door/GetAlteringWeightage').subscribe((res: any) => {
      if (res?.data?.value) {
        this.isLoading = false;
        this.weightageList = res?.data?.value;
      }
    }, (error) => {
      console.error("Error:", error);
      this.isLoading = false;
    });
  }

  updateWeightage(eve: any, item: any, i: any): void {
    const value = eve?.value;
    const numericValue = value === '' ? '' : Number(value);
    this.weightageUpdateSubject.next({ value: numericValue, item, index: i });
  }

  getSumOfWeightage(): number {
    return this.weightageList?.reduce((sum: any, item: any) => sum + Number(item.weightage || 0), 0);
  }

  changeWeightage() {
    this.isLoading = true;
    this.isWeightageCanUpdate = false;
    this.weightageService.postWeightage('Door/UpdateAIWeightage', this.weightageList).subscribe((res: any) => {
      if (res?.data?.value) {
        this.weightageList = res?.data?.value;
        this.showToast('Weightage updated successfully!', 'success');
        this.isLoading = false;
        if(this.searchText){
          //this.getAIProcessedExcelData(this.searchText);
        }        
      }
    }, (error) => {
      console.error("Error:", error);
      this.isLoading = false;
      //this.showToast('Weightage failed to update!', 'danger');
    });
  }

  showToast(message: string, type: 'success' | 'danger' | 'warning' = 'success') {
    this.toastMessage = message;
    const toastEl = this.toastElement.nativeElement;
    toastEl.className = `toast align-items-center text-white bg-${type} border-0`;
    const toast = new Toast(toastEl);
    toast.show();
  }
}
