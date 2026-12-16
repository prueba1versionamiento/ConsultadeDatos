import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-activar',
    templateUrl: 'activar.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, JasperModule]
})
export class ActivarComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public mostrarReporte = false;
    public titular: boolean;
    public tercero: boolean;
    public mostrarCkecks: boolean;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'ACTIVAR', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        this.titular = null;
        this.tercero = null;
        this.mostrarCkecks = false;
        super.init();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.mostrarReporte = false;
    }


    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if ((this.titular === null && this.tercero === null) || (!this.titular && !this.tercero)) {
            this.mostrarMensajeError('NO HA SELECCIONADO SI ES TITULAR O TERCERA PERSONA');
            return;
        }
        if ((this.titular === null && this.tercero === null) || (this.titular && this.tercero)) {
            this.mostrarMensajeError('DEBE ELEGIR UNA SOLA OPCIÓN: TITULAR O TERCERA PERSONA');
            return;
        }

        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }


        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        this.rqMantenimiento.titular = (this.titular !== null && this.titular) ? 1 : 0;
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod == 'OK') {
            if (this.titular) {
                this.mostrarReporte = true;
            }
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            this.mostrarCkecks = false;
            return;
        }
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.consultar();
        this.mostrarCkecks = true;
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'INA';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mcampos.cventanillaext = reg.registro.cventanillaext;
        this.consultar();
        this.mostrarCkecks = true;
    }

    checkTitular() {
        this.tercero = false;
    }

    checkTercero() {
        this.titular = false;
    }

    descargarReporte(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            return this.mostrarMensajeInfo("INGRESE CUENTA QUE SE VA ACTIVAR.")
        }
        this.jasper.nombreReporteJasper = '5/solicitud_activacion_cuentas.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD ACTIVACION DE CUENTA ' + this.mcampos.npersona;
        this.jasper.parametros.coperacion = this.rqMantenimiento.coperacion;
        this.jasper.parametros.cventanillaext = this.mcampos.cventanillaext;
        this.jasper.generaReporteCore();
    }

}
