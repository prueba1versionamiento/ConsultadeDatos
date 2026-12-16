import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-precancelacion',
    templateUrl: 'precancelacion.html',
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, JasperModule, ImprimirComponent],
})
export class PrecancelacionComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild('tblpago', { static: false }) tblpago: ElementRef;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild("precancelacion", { static: false })
    public jasper: JasperComponent;

    @ViewChild("precancelacionefectivo", { static: false })
    public jasperefectivo: JasperComponent;

    consultaRubros = true;

    public mostrarReporte = false;

    public controlDescargaReporte = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.mcampos.imprimirsolicitud = false;
    }

    ngAfterViewInit() {
    }

    // Inicia CONSULTA *********************

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        super.consultar();
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.consultaRubros) {
            super.postQueryEntityBean(resp);
        } else {
            const objresp = resp['VISTA'];
            if (objresp !== undefined) {
                this.mcampos.npersona = objresp.nombre;
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.limpiarMensajes();
        if (this.grabo) {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
            return;
        }

        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp, true);
        if (resp.cod == "OK") {
            this.mostrarReporte = true;
            this.controlDescargaReporte = true;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        this.mostrarReporte = false;
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.identificacion = resp.OPERACION[0].identificacion;
        this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
        this.mcampos.npersona = resp.OPERACION[0].n_persona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;

        this.consultarDatosOperacion();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.identificacion = reg.registro.mcampos.identificacion;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
        this.mcampos.npersona = reg.registro.mcampos.npersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.consultarDatosOperacion();
        this.mostrarReporte = false;
    }

    public consultarDatosOperacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDOPRECANCELACIONCARTERA';
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.valor = resp.SALDO[0]['saldo'];
                    this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public actualizarMonto() {
        this.rqMantenimiento.monto = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.rqMantenimiento.monto = this.rqMantenimiento.monto + this.lregistros[i].monto;
            }
        }
        return this.rqMantenimiento.monto;
    }

    get rubrosFiltrados() {
        return this.lregistros.filter(r => r.nombre.toLowerCase() !== 'cheques');
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = "7/solicitud_precancelacion_caja.jasper";
        this.jasper.nombreArchivo = "SOLICITUD_PRECANCELACION_CAJA";

        // Agregar parametros
        if (this.estaVacio(this.mcampos.coperacion)) {
            return this.mostrarMensajeInfo(
                "FALTA SELECCIONAR OPERACION DE CARTERA"
            );
        }

        if (this.estaVacio(this.rqMantenimiento.monto)) {
            return this.mostrarMensajeInfo("FALTA INGRESAR VALOR A PAGAR");
        }
        this.jasper.parametros.coperacion = this.mcampos.coperacion;
        this.jasper.parametros.monto = this.rqMantenimiento.monto.toString();
        this.jasper.generaReporteCore();
    }

    public descargarReportePrecancelacionEfectivo() {
        if (!this.controlDescargaReporte) {
            this.mostrarMensajeError("SE REQUIERE GRABAR LA TRANSACCIÓN PARA GENERAR EL REPORTE");
            return;
        }
        this.jasperefectivo.nombreReporteJasper = '7/precancelacionpagoefectivo.jasper';
        this.jasperefectivo.nombreArchivo = 'SOLICITUD_precancelacion_pago_efectivo';

        this.jasperefectivo.parametros.fechaemision = this.appService.dtoServicios.mradicacion['fcontable'];
        this.jasperefectivo.parametros.sucursalemision = this.appService.dtoServicios.mradicacion['csucursal'].toString();
        this.jasperefectivo.parametros.nompersona = this.mcampos.npersona;
        this.jasperefectivo.parametros.cedula = this.mcampos.identificacion;
        this.jasperefectivo.parametros.numoperacion = this.mcampos.coperacion;
        this.jasperefectivo.parametros.valorpagar = this.rqMantenimiento.monto.toString();
        this.jasperefectivo.parametros.codpersona = this.mcampos.cpersona;
        this.jasperefectivo.generaReporteCore();
    }
}
