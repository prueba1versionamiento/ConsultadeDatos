import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '../../servicios/cima-lib-app.service';



@Component({
    selector: 'clib-recargar',
    standalone: true,
    template: ``
})
export class RecargarComponent implements OnInit {

    constructor(public router: Router, public appService: AppService) {
    }

    ngOnInit() {
        const tabindex = Number(sessionStorage.getItem('tabindexactual'));
        const tabid = 'tab' + (tabindex + 1);
        if (sessionStorage.getItem(tabid) !== null && sessionStorage.getItem(tabid) !== undefined) {
            const tabStorageItem = JSON.parse(sessionStorage.getItem(tabid));
            const cpagina = tabStorageItem['path'].replace('/', '');
            const outlets = {};
            outlets[tabid] = [cpagina + '-' + tabid];

            if (this.appService.isMultiTab) {
                this.router.navigate(['/', 'tabs', { outlets: outlets }], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
            } else {
                this.router.navigate(['/' + cpagina], { skipLocationChange: this.appService.dtoServicios.skipLocationChange });
            }
        }
    }
}
