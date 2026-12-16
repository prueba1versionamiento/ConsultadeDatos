import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-informacion-general-jur',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, JasperModule]
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('resfiscaljur', { static: false })
    public resfiscaljur: JasperComponent;

    @ViewChild('actdatosjur', { static: false })
    public actdatosjur: JasperComponent;

    @Input()
    juridica: BaseComponent;

    @Input()
    detalle: BaseComponent;

    // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
    public mostrareditar = false;

    public mostrarDialogoReporte = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
        if (this.tran === 2) {
            this.mostrareditar = true;
        }
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        if (this.detalle.registro.identificacion.length > 3) {
            const tercerdigito = this.detalle.registro.identificacion.substr(2, 1);
            if (tercerdigito !== '6' && tercerdigito !== '9') {
                this.editable = true;
                this.formeditable = true;
                super.mostrarMensajeError('EL TERCER DÍGITO DEL RUC PARA EMPRESAS PUBLICAS TIENE QUE SER (6) Y PARA EMPRESAS PRIVADAS (9)');
                return;
            }
        }
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    mostrarDialogoReportes() {
        this.mostrarDialogoReporte = true;
    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK')
            this.descargarReporteActDatosJuridica();
    }

    descargarReporteResFiscalSociedades(): void {
        this.resfiscaljur.nombreReporteJasper = '3/residenciafiscalSociedades.jasper';
        this.resfiscaljur.nombreArchivo = 'RESIDENCIA_FISCAL_SOCIEDADES_' + this.detalle.registro.pk.cpersona;

        // Agregar parametros
        this.resfiscaljur.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.resfiscaljur.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.resfiscaljur.parametros.cpersona = this.detalle.registro.pk.cpersona + '|long';

        this.resfiscaljur.generaReporteCore();
    }

    descargarReporteActDatosJuridica(): void {
        this.actdatosjur.nombreReporteJasper = '3/actualiza_datos_persona_juridica.jasper';
        this.actdatosjur.nombreArchivo = 'ACTUALIZACION_DATOS_JURIDICA_' + this.detalle.registro.pk.cpersona;

        // Agregar parametros
        this.actdatosjur.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.actdatosjur.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.actdatosjur.parametros.identificacion = this.detalle.registro.identificacion;

        this.actdatosjur.generaReporteCore();
    }

    descargarReporteResFiscalControl(): Boolean {
        if (this.juridica.registro.cpersonarepresentantelegal != null) {
            this.actdatosjur.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
            this.actdatosjur.nombreArchivo = 'RESIDENCIA_FISCAL_EJERCECONTROL_' + this.detalle.registro.pk.cpersona;

            // Agregar parametros
            this.actdatosjur.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.actdatosjur.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
            this.actdatosjur.parametros.cpersona = this.juridica.registro.cpersonarepresentantelegal + '|long';
            this.actdatosjur.generaReporteCore();
        }
        else {
            super.mostrarMensajeError("EMPRESA NO TIENE DEFINIDO UN REPRESENTANTE LEGAL");
            return false;
        }
        return true;
    }

    habilitacionEmail(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.tran !== 2 && this.tran !== 11));
        return this.tran == 10 && this.mod == 3 ? !this.editable : transHabilitarEdicion;
    }

    habilitacionCelular(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.tran !== 2 && this.tran !== 11));
        return this.tran == 10 && this.mod == 3 ? !this.editable : transHabilitarEdicion;
    }

    onCotizaBolsaClick() {
        if (this.juridica.registro.cotizabolsa == false) {
            this.juridica.registro.nombremercadocotiza = null;
        }
    }

}
