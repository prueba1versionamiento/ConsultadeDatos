import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovChequesComponent } from '@cima/modulos/vista/lov/cheques/componentes/lov.cheques.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-devolucion-locales',
    templateUrl: 'devolucionLocales.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, LovChequesComponent, JasperModule]
})
export class DevolucionLocalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    lovOperacion: LovOperVistaComponent;

    @ViewChild(LovChequesComponent, { static: false })
    private lovcheques: LovChequesComponent;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('monto', { static: false })
    public monto: ElementRef;

    public tvischeques: any = {};

    private lovdebito = true;

    public total = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran !== 68) {
            this.consultar();
        }
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion === undefined)) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(this.mcampos.cuentaduenacheque)) {
            this.mostrarMensajeError('CHEQUE REQUERIDO');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        this.rqMantenimiento.LCHEQUES = this.obtenerCodigosCheques();
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        if (this.formFiltros.valid) {
            return super.validaGrabar();
        } else {
            this.mostrarMensajeError('CAMPOS REQUERIDOS');
            return false;
        }
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    obtenerCodigosCheques() {
        const lcheques = [];
        const aux: any = {};
        aux.coperacion = this.tvischeques.pk.coperacion;
        aux.mensaje = this.tvischeques.pk.mensaje;
        aux.secuencia = this.tvischeques.pk.secuencia;
        aux.mensajedev = this.tvischeques.mensajedev;
        lcheques.push(aux);
        return lcheques;
    }


    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.nombre = resp.OPERACION.n_persona;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.mcampos.ntipoprod = resp.OPERACION.ntipoprod;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.enceraMcampos();
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacion.rqConsulta.permitedebitoscreditos = '1';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operaciones. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cmoneda = reg.registro.cmoneda;
            this.mcampos.coperacionvista = reg.registro.coperacion;
            this.mcampos.nmoneda = reg.registro.moneda;
            this.mcampos.ntipoprod = reg.registro.producto + ' - ' + reg.registro.tipoproducto;
            this.rqMantenimiento.cmoneda = this.mcampos.cmoneda;
            this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
            this.mcampos.cpersona = reg.registro.mcampos.cpersona;
            this.enceraMcampos();
        }
    }

    /**Muestra lov de cheques depositados de la operacion a la vista */
    mostrarLovCheques(): void {
        if (this.mcampos.coperacionvista === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UNA OPERACIÓN A LA VISTA A DEVOLVER EL CHEQUE');
            return;
        }
        this.lovcheques.mfiltrosigual.pk_coperacion = this.mcampos.coperacionvista;
        if (this.tran === 66 || this.tran === 67) {
            this.lovcheques.mfiltrosesp.devuelto = 'is null';
            this.lovcheques.mfiltrosesp.confirmado = 'is null';
        }
        if (this.tran === 68) {
            this.lovcheques.mfiltrosigual.devuelto = true;
            this.lovcheques.mfiltrosesp.fentregacleinte = 'is null';
        }

        this.lovcheques.showDialog();
        this.lovcheques.consultar();
    }

    fijarLovChequesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.tvischeques = reg.registro;
            this.mcampos.cuentaduenacheque = this.tvischeques.cuentaduenacheque;
            this.mcampos.numerocheque = this.tvischeques.numerocheque;
            this.mcampos.valorcheque = this.tvischeques.valorcheque;
            this.calculaComision(0);
        }
    }

    public calculaComision(monto: number) {
        if (this.tran !== 66) {
            return;
        }

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.cconcepto = 17;
        rqConsulta.monto = monto;
        rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
        rqConsulta.rubro = 3;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    const lrubrosresp = resp.RUBROS;
                    for (const i in this.lregistros) {
                        if (this.lregistros.hasOwnProperty(i)) {
                            const item = this.lregistros[i];
                            for (const j in lrubrosresp) {
                                if (lrubrosresp.hasOwnProperty(j)) {
                                    const itemresp = lrubrosresp[j];
                                    if (item.rubro === itemresp.rubro) {
                                        item.monto = itemresp.valor;
                                    }
                                }
                            }
                        }
                    }
                    this.sumaTotal();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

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
        this.rqMantenimiento.monto = this.total;
    }

    enceraMcampos() {
        this.mcampos.cuentaduenacheque = null;
        this.mcampos.numerocheque = null;
        this.mcampos.valorcheque = null;
    }
}
