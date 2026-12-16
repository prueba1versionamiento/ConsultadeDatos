import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovTarjetaOperacionComponent } from '../../lov/lovoperaciontarjeta/componentes/lov.tarjetaoperacion.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-anulacion-operacion',
    templateUrl: 'anulacionSolicitud.html',
    standalone: true,
    imports: [SharedModule, LovTarjetaOperacionComponent],
})
export class AnulacionSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovTarjetaOperacionComponent, { static: true })
    private lovOperacionComponent: LovTarjetaOperacionComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
        this.lovOperacionComponent.mensaje = "LA OPERACIÓN NO PUEDE SER ANULADA DEBIDO A QUE NO CUMPLE LAS CONDICIONES ESTABLECIDAS.";
        this.lovOperacionComponent.mfiltros.cestatussolicitud = `APR`;
        this.lovOperacionComponent.mfiltrosesp.cestatus = `is null`;
        this.lovOperacionComponent.mfiltrosesp.generoarchivoenvio = `= false or generoarchivoenvio is null`;
    }


    actualizar() {
        super.actualizar();
    }


    public postQuery(resp: any) {

    }


    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }

        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('CODIGO DE PERSONA REQUERIDA');
            return;
        }

        if (this.estaVacio(this.mcampos.csolicitud)) {
            this.mostrarMensajeError('NÚMERO DE SOLICITUD REQUERIDA');
            return;
        }


        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }


    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }

        let genarchivo = true;
        if (this.estaVacio(resp.TTCROPERACION[0].generoarchivoenvio)) {
            genarchivo = false;
        } else {
            genarchivo = resp.TTCROPERACION[0].generoarchivoenvio;
        }

        let estadosol = true;
        if (!this.estaVacio(resp.TTCROPERACION[0].cestatussolicitud) && resp.TTCROPERACION[0].cestatussolicitud === 'APR') {
            estadosol = false
        }

        if (!this.estaVacio(resp.TTCROPERACION[0].cestatus) || genarchivo || estadosol) {
            this.mostrarMensajeError('LA OPERACIÓN NO PUEDE SER ANULADA DEBIDO A QUE NO CUMPLE LAS CONDICIONES ESTABLECIDAS.');
            return;
        }

        this.mcampos.coperacion = resp.TTCROPERACION[0].coperacion;
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.csolicitud = resp.TTCROPERACION[0].csolicitud;
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacion(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.cpersona;
        this.mcampos.csolicitud = reg.registro.csolicitud;
    }

}
