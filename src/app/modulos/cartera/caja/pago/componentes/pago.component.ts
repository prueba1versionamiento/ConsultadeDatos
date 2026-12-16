import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { ElementRef } from '@angular/core';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ChequesLocalesModule } from '@cima/modulos/caja/cheques/cheques.module';

@Component({
    selector: "app-pago",
    templateUrl: "pago.html",
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, ImprimirComponent, JasperModule, AltaDenominacionComponent, ChequesLocalesModule],
})
export class PagoComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false })
    private lovOperacion: LovOperCarteraComponent;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    @ViewChild("lavado", { static: false })
    public lavado: JasperComponent;

    @ViewChild(AltaDenominacionComponent, { static: false })
    private billetes: AltaDenominacionComponent;

    @ViewChild("tblpago", { static: false }) tblpago: ElementRef;
    @ViewChild("numpapeleta", { static: false }) numpapeleta: ElementRef;

    consultaRubros = true;
    public controllavado = false;
    public licitudfondos = false;
    public esPagoPorRubro = false;
    public lrubrosvencidos = [];
    private lrubrospagar = [];

    public ltipoidentificacion: SelectItem[] = [{ label: "...", value: null }];
    public total = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "DtoRubro", "RUBROS", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran === 5) {
            this.esPagoPorRubro = true;
            this.mcampos.totalapagarrubros = 0;
        }
        if (this.tran === 67) {
            this.rqMantenimiento.permitecobrocastigados = true;
        }
        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push({ label: "...", value: null });
        this.ltipoidentificacion.push({ label: "CÉDULA", value: "C" });
        this.ltipoidentificacion.push({ label: "PASAPORTE", value: "E" });
    }

    ngAfterViewInit() { }

    // Inicia CONSULTA *********************

    consultar() {
        this.rqConsulta.mdatos.CODIGOCONSULTA = "RUBROSTRANSACCION";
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
            const objresp = resp.VISTA;
            if (objresp !== undefined) {
                this.mcampos.npersona = objresp.nombre;
            }
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.rqMantenimiento.monto = this.total;
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            this.mostrarMensajeError("MONTO A PAGAR REQUERIDO");
            return;
        }
        if (
            this.esPagoPorRubro &&
            this.rqMantenimiento.monto > this.mcampos.totalapagarrubros
        ) {
            this.mostrarMensajeError(
                "MONTO MÁXIMO A PAGAR NO PUEDE EXEDER EL VALOR DE RUBROS A PAGAR"
            );
            return;
        }
        if (
            !this.esPagoPorRubro &&
            this.rqMantenimiento.monto > this.mcampos.valor
        ) {
            this.mostrarMensajeError(
                "MONTO MÁXIMO A PAGAR NO PUEDE EXEDER DEL VALOR ADEUDADO A LA FECHA"
            );
            return;
        }

        if (!this.formFiltros.valid) {
            this.mostrarMensajeError("DATOS DEL DEPOSITANTE REQUERIDOS");
            return;
        }

        if (!this.billetes.validarBilletes()) {
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.lrubrospagar = this.lrubrospagar;
        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(
            this.billetes.alias,
            this.billetes.getMantenimiento(2)
        );
        if (this.controllavado) {
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
        }
        super.grabar({ multiplecommit: false });
    }

    validaGrabar() {
        if (!this.formFiltros.valid) {
            this.mostrarMensajeError("DATOS DEL DEPOSITANTE REQUERIDOS");
            return false;
        }
        return true;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.imprimir.ejecutar(resp, true);
        }
        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.identificacion = resp.OPERACION[0].identificacion;
        this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
        this.mcampos.npersona = resp.OPERACION[0].n_persona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.rqMantenimiento.cmoneda = resp.OPERACION[0].cmoneda;
        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = false;
        this.consultarDatosOperacion();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = "in ('VIG','VEN')";
        if (this.tran === 67) {
            this.lovOperacion.mfiltrosesp.cestatus = "in ('CAS')";
        }

        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.mcampos.identificacion = reg.registro.mcampos.identificacion;
        this.mcampos.tipoidentificacion =
            reg.registro.mcampos.tipoidentificacion;
        this.mcampos.npersona = reg.registro.mcampos.npersona;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = false;
        this.consultarDatosOperacion();
    }

    public consultarDatosOperacion() {
        this.consultaTotalVencido();
        if (this.esPagoPorRubro) {
            this.consultaValoresVencidosPorRubro();
        }
    }

    private consultaTotalVencido() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "SALDOVENCIDOCARTERA";
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.valor = resp.SALDO[0].saldo;
                    // this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
                    this.numpapeleta.nativeElement.focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private consultaValoresVencidosPorRubro() {
        this.mcampos.totalapagarrubros = 0;
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "CONSULTARUBROSVENCIDOSCARTERA";
        rqConsulta.coperacion = this.mcampos.coperacion;
        rqConsulta.valoresporcuota = false; // trae valores vencidos acumulados por csaldo.
        if (!this.estaVacio(this.mcampos.incluyepagoobligatorio)) {
            // consulta saldos de accruales de cuota en curso.
            rqConsulta.incluyepagoobligatorio =
                this.mcampos.incluyepagoobligatorio;
        }
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lrubrosvencidos = resp.RUBROS;
                    // this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
                    this.numpapeleta.nativeElement.focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public verificaDatos() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            this.mcampos.mismodepositante = false;
            return;
        }
        if (
            this.mcampos.mismodepositante &&
            this.mcampos.tipoidentificacion !== "R"
        ) {
            this.rqMantenimiento.tipoidentipersonatran =
                this.mcampos.tipoidentificacion;
            this.rqMantenimiento.identipersonatran =
                this.mcampos.identificacion;
            this.rqMantenimiento.nombrepersonatran = this.mcampos.npersona;
            this.rqMantenimiento.cpersonatran = this.mcampos.cpersona;
        } else {
            this.rqMantenimiento.tipoidentipersonatran = "C";
            this.rqMantenimiento.identipersonatran = null;
            this.rqMantenimiento.nombrepersonatran = null;
        }
    }

    public actualizarMonto() {
        this.rqMantenimiento.monto = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.rqMantenimiento.monto =
                    this.rqMantenimiento.monto + this.lregistros[i].monto;
            }
        }
        return this.rqMantenimiento.monto;
    }

    public actualizarRubrosPagados() {
        this.mcampos.totalapagarrubros = 0;
        this.lrubrospagar = [];
        for (const i in this.lrubrosvencidos) {
            if (this.lrubrosvencidos.hasOwnProperty(i)) {
                const reg = this.lrubrosvencidos[i];
                if (reg.pagar) {
                    this.mcampos.totalapagarrubros =
                        this.mcampos.totalapagarrubros + reg.monto;
                    this.lrubrospagar.push({ csaldo: reg.csaldo, pagar: true });
                }
            }
        }
        this.mcampos.totalapagarrubros = parseFloat(
            this.mcampos.totalapagarrubros.toFixed(2)
        );
        return this.mcampos.totalapagarrubros;
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = "5/licitud_fondos.jasper";
        this.lavado.nombreArchivo =
            "LICITUD_FONDOS_" + this.mfiltros.coperacion;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvista;
        this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
        this.lavado.parametros.monto = this.rqMantenimiento.monto + "|number";
        this.lavado.parametros.mismodepositante = this.estaVacio(
            this.mcampos.mismodepositante
        )
            ? false
            : this.mcampos.mismodepositante;

        this.lavado.parametros.tipoidentificaciontitular =
            this.mcampos.tipoidentificacion;
        this.lavado.parametros.identificaciontitular =
            this.mcampos.identificacion;
        this.lavado.parametros.npersonatitular = this.mcampos.npersona;

        this.lavado.parametros.tipoidentificaciontercero =
            this.rqMantenimiento.tipoidentipersonatran;
        this.lavado.parametros.identificaciontercero =
            this.rqMantenimiento.identipersonatran;
        this.lavado.parametros.npersonatercero =
            this.rqMantenimiento.nombrepersonatran;

        this.lavado.generaReporteCore();
    }

    mostrarDetalleBilletes(): void {
        this.billetes.mostrarDialogo();
    }

    fijarValorBilletes(data: any) { }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
        this.actualizarMonto();
    }
}
