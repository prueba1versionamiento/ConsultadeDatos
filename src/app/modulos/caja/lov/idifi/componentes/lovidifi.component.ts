import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { OnInit, AfterViewInit, Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';

import { AutofocusDirective } from '@cima/util/componentes/directivas/autofocus.directive';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-lov-idifi',
    templateUrl: 'lovidifi.html',
    standalone: true,
    imports: [SharedModule, AutofocusDirective]
})
export class LovIdifiComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    displayLov: boolean = false;

    @Output() eventoSelectedLov = new EventEmitter();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LOVIDIFI', false, false);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.initLov(this.formFiltros);
        this.rqConsulta.grabarlog = '0';
    }

    ngAfterViewInit(): void { }

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'LOVIDIFIOCTUPUS';
        this.rqConsulta.descripcion = this.mfiltros.descripcion;
        super.consultar();
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    seleccionaRegistro(reg: any): void {
        this.eventoSelectedLov.emit({ registro: reg.data });
        this.displayLov = false;
    }

    showDialogLov() {
        this.displayLov = true;
    }

}