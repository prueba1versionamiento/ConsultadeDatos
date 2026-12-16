import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: "app-pago-debito",
    templateUrl: "pagoDebito.html",
    standalone: true,
    imports: [SharedModule, LovOperCarteraComponent, LovOperVistaComponent, ImprimirComponent],
})
export class PagoDebitoComponent extends BaseComponent implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperCarteraComponent, { static: false }) private lovOperacion: LovOperCarteraComponent;

    @ViewChild(ImprimirComponent, { static: false }) private imprimir: ImprimirComponent;

    @ViewChild(LovOperVistaComponent, { static: false }) private lovOperacionVista: LovOperVistaComponent;

    @ViewChild("valorpagar", { static: false }) valorpagar: ElementRef;

    public esPagoPorRubro = false;
    private lrubrospagar = [];
    public lrubrosvencidos = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "PAGODEBITOCUENTA", false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        if (this.tran === 6 || this.tran === 58) {
            this.esPagoPorRubro = true;
            this.mcampos.totalapagarrubros = 0;
        }
        if (this.tran === 66) {
            this.rqMantenimiento.permitecobrocastigados = true;
        }
    }

    ngAfterViewInit() {
        this.lovOperacionVista.buscarporcuenta = false;
        this.lovOperacionVista.buscarporlov = false;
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
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.coperacionvista)) {
            this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) DE DEBITO REQUERIDA");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.monto)) {
            this.mostrarMensajeError("MONTO A PAGAR REQUERIDO");
            return;
        }
        if (this.esPagoPorRubro && this.rqMantenimiento.monto > this.mcampos.totalapagarrubros) {
            this.mostrarMensajeError("MONTO MÁXIMO A PAGAR NO PUEDE EXEDER EL VALOR DE RUBROS A PAGAR");
            return;
        }
        if (!this.esPagoPorRubro && this.rqMantenimiento.monto > this.mcampos.valor) {
            this.mostrarMensajeError("MONTO MÁXIMO A PAGAR NO PUEDE EXEDER DEL VALOR ADEUDADO A LA FECHA");
            return;
        }

        if (this.tran === 56 || this.tran === 58) {
            this.rqMantenimiento.permitecobroenlegal = true;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;
        this.rqMantenimiento.lrubrospagar = this.lrubrospagar;
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.imprimir.ejecutar(resp, true);
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionCartera(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.consultarDatosOperacion();
        if (this.tran === 54 && this.mod === 7) {
            this.lovOperacionVista.mfiltrosesp = {
                "t.cpersona in ": "(select a.pk.cpersona from TcarOperacionPersona a where a.pk.coperacion = '" + this.mcampos.coperacion + "') or t.cpersona in (select d.pk.cpersonavinculada from TcarOperacionPersona c, TperVinculacionFamiliar d where c.pk.cpersona = d.pk.cpersona and d.ctipovinculacion = 5 and c.pk.coperacion = '" + this.mcampos.coperacion + "')",
            }
        } else {
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        }
        this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";

        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        this.lovOperacion.mfiltrosesp.cestatus = "in ('VIG','VEN','CAS')";
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion de cartera. */
    fijarLovOperacionCarteraSelec(reg: any): void {
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.consultarDatosOperacion();
        if (this.tran == 54 && this.mod == 7) {
            this.lovOperacionVista.mfiltrosesp = {
                "t.cpersona in ": "(select a.pk.cpersona from TcarOperacionPersona a where a.pk.coperacion = '" + this.mcampos.coperacion + "') or t.cpersona in (select d.pk.cpersonavinculada from TcarOperacionPersona c, TperVinculacionFamiliar d where c.pk.cpersona = d.pk.cpersona and d.ctipovinculacion = 5 and c.pk.coperacion = '" + this.mcampos.coperacion + "')",
            }
        } else {
            this.lovOperacionVista.mfiltros.cpersona = reg.registro.mcampos.cpersona;
        }
        this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== "OK") {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cmonedavista = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;
        this.valorpagar.nativeElement.focus();
    }

    /**Muestra lov de operaciones a la vista. */
    mostrarLovOperacionVista(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'INA') ";
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.saldodisponible = reg.registro.disponible;
        if (this.tran === 54 && this.mod === 7) {
            this.lovOperacionVista.mcampos.identificacion = reg.registro.identificacion;
            this.lovOperacionVista.mcampos.npersona = reg.registro.nombre;
            this.lovOperacionVista.mcampos.cpersona = reg.registro.cpersona;
        } else if (this.estaVacio(this.lovOperacionVista.mcampos.identificacion)) {
            this.lovOperacionVista.mcampos.identificacion = this.lovOperacion.mcampos.identificacion;
            this.lovOperacionVista.mcampos.npersona = this.lovOperacion.mcampos.npersona;
            this.lovOperacionVista.mcampos.cpersona = this.lovOperacion.mcampos.cpersona;
        }
        this.mcampos.cmonedavista = reg.registro.cmoneda;
        this.rqMantenimiento.coperacionvista = reg.registro.coperacion;
        this.valorpagar.nativeElement.focus();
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

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
            if (resp.cod !== 'OK') {
                return;
            }
            this.mcampos.valor = resp.SALDO[0].saldo;
        }, error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
        });
    }

    private consultaValoresVencidosPorRubro(event?: any) {
        this.mcampos.totalapagarrubros = 0;
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "CONSULTARUBROSVENCIDOSCARTERA";
        rqConsulta.coperacion = this.mcampos.coperacion;
        rqConsulta.valoresporcuota = false; // trae valores vencidos acumulados por csaldo.
        if (!this.estaVacio(this.mcampos.incluyepagoobligatorio)) {
            // consulta saldos de accruales de cuota en curso.
            rqConsulta.incluyepagoobligatorio = this.mcampos.incluyepagoobligatorio;
        }

        if (!this.estaVacio(event)) {
            this.mcampos.incluyecuotaencurso = event.checked;
        }

        rqConsulta.incluyecuotaencurso = this.mcampos.incluyecuotaencurso;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
            if (resp.cod !== 'OK') {
                return;
            }
            this.lrubrosvencidos = resp.RUBROS;
        }, error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
        });
    }

    public actualizarRubrosPagados() {
        this.mcampos.totalapagarrubros = 0;
        this.lrubrospagar = [];
        for (const i in this.lrubrosvencidos) {
            if (this.lrubrosvencidos.hasOwnProperty(i)) {
                const reg = this.lrubrosvencidos[i];
                if (reg.pagar) {
                    this.mcampos.totalapagarrubros = this.mcampos.totalapagarrubros + reg.monto;
                    this.lrubrospagar.push({ csaldo: reg.csaldo, pagar: true });
                }
            }
        }
        this.mcampos.totalapagarrubros = parseFloat(this.mcampos.totalapagarrubros.toFixed(2));
        return this.mcampos.totalapagarrubros;
    }
}
