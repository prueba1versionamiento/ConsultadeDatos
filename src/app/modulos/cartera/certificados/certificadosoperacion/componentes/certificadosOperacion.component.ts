import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionCarteraComponent } from '../../../lov/operacion/componentes/lov.operacionCartera.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cert-ope',
    templateUrl: 'certificadosOperacion.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionCarteraComponent, JasperModule],
})
export class CertificadosOperacionComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionCarteraComponent, { static: false })
    private lovOperacion: LovOperacionCarteraComponent;

    @ViewChild('opevigente', { static: false })
    public opevigente: JasperComponent;


    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'CERTIFICADOSOPE', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mfiltros.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;

            this.mostrarLovOperacion();
            this.lovOperacion.consultar();
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacion(): void {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacion.mfiltros.cpersona = this.mfiltros.cpersona;
        this.lovOperacion.showDialog();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.cestatus = reg.registro.cestatus;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.nmoneda = reg.registro.nmoneda;

        if (reg.registro.cestatus !== 'VIG' && reg.registro.cestatus !== 'CAN') {
            this.mostrarMensajeError('EL CRÉDITO DEBE ESTAR VIGENTE O CANCELADA');
            return;
        }
    }

    descargarReporteOpeVig(): void {
        if (this.mcampos.cestatus !== 'VIG' && this.mcampos.cestatus !== 'CAN') {
            this.mostrarMensajeError('EL CRÉDITO DEBE ESTAR VIGENTE O CANCELADA');
            return;
        }
        this.opevigente.nombreReporteJasper = '7/certificado_ope_vig.jasper';
        this.opevigente.nombreArchivo = 'CERTIFICADO_OPERACION_VIGENTE_' + this.mcampos.coperacion;

        // Agregar parametros
        this.opevigente.parametros.coperacion = this.mcampos.coperacion;

        this.opevigente.generaReporteCore();
    }
}
