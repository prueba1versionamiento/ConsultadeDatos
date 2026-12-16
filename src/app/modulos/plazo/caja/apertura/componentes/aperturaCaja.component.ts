import { SelectItem } from 'primeng/api';
import { ChequesLocalesComponent } from './../../../../caja/cheques/componentes/cheques.component';
import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { ImprimirComponent } from '../../../../../util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { ChequesLocalesModule } from '../../../../caja/cheques/cheques.module';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-apertura-caja',
    templateUrl: 'aperturaCaja.html',
    standalone: true,
    imports: [SharedModule, LovOperPlazoComponent, AltaDenominacionComponent, ChequesLocalesModule, ImprimirComponent]
})
export class AperturaCajaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperPlazoComponent, { static: false })
    private lovOperacion: LovOperPlazoComponent;

    @ViewChild(ChequesLocalesComponent, { static: false })
    private cheques: ChequesLocalesComponent;

    @ViewChild(AltaDenominacionComponent, { static: false })
    private billetes: AltaDenominacionComponent;

    @ViewChild('tblpago', { static: false }) tblpago: ElementRef;

    @ViewChild(ImprimirComponent, { static: false })
    private imprimir: ImprimirComponent;

    public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

    consultaRubros = true;

    public total = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);

        this.ltipoidentificacion = [];
        this.ltipoidentificacion.push({ label: '...', value: null });
        this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
        this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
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
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.mcampos.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.coperacion = this.mcampos.coperacion;

        if (!this.billetes.validarBilletes()) {
            return;
        }
        if (!this.cheques.validarCheques()) {
            return;
        }

        if (this.estaVacio(this.rqMantenimiento.nombrepersonatran)) {
            this.mostrarMensajeError('DATOS DEL DEPOSITANTE REQUERIDOS');
            return;
        }

        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.cheques.alias, this.cheques.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(3));
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        console.log("resiesta de guardar");
        console.log(resp);
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.imprimir.ejecutar(resp, true, false);
        }
    }

    /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
    public manejarDatosLovOperacionPlazo(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacion = resp.OPERACION[0].coperacion;
        this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
        this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
        this.mcampos.cpersona = resp.OPERACION[0].cpersona;
        this.mcampos.npersona = resp.OPERACION[0].n_persona;
        this.mcampos.identificacion = resp.OPERACION[0].identificacion;

        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = true;
        this.consultarDatosOperacion();
        this.verificaDatos();
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionPlazo(): void {
        this.lovOperacion.mfiltros.cestatus = 'APR';
        this.lovOperacion.showDialogPersona();
    }

    /**Retorno de lov de operacion. */
    fijarLovOperacionPlazoSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos = reg.registro.mcampos;
        this.mcampos.coperacion = reg.registro.coperacion;
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;

        this.rqMantenimiento.tipoidentipersonatran = null;
        this.rqMantenimiento.identipersonatran = null;
        this.rqMantenimiento.nombrepersonatran = null;
        this.mcampos.mismodepositante = true;
        this.consultarDatosOperacion();
        this.verificaDatos();
    }


    public consultarDatosOperacion() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'SALDOAPERTURAPLAZO';
        rqConsulta.coperacion = this.mcampos.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.mcampos.efectivo = resp.SALDOAPERTURA[0]['efectivo'];
                    this.mcampos.cheques = resp.SALDOAPERTURA[0]['cheques'];
                    this.mcampos.debito = resp.SALDOAPERTURA[0]['debito'];

                    // fija valores en rubros
                    this.lregistros[0].monto = this.mcampos.efectivo;
                    this.lregistros[1].monto = this.mcampos.cheques;
                    this.actualizarMonto();
                    this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private actualizarMonto() {
        this.rqMantenimiento.monto = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                this.rqMantenimiento.monto = this.rqMantenimiento.monto + this.lregistros[i].monto;
            }
        }
        return this.rqMantenimiento.monto;
    }

    mostrarDetalleBilletes(): void {
        this.billetes.mostrarDialogo();
    }

    fijarValorBilletes(data: any) {
    }

    mostrarDetalleCheques(): void {
        this.cheques.mostrarDialogo();
    }


    fijarValorCheques(data: any) {
        this.lregistros[1].monto = data.total;
        this.sumaTotal();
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
    }


    public verificaDatos() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            this.mcampos.mismodepositante = false;
            return false;
        }
        if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
            this.rqMantenimiento.tipoidentipersonatran = this.mcampos.tipoidentificacion;
            this.rqMantenimiento.identipersonatran = this.mcampos.identificacion;
            this.rqMantenimiento.nombrepersonatran = this.mcampos.npersona;
            this.rqMantenimiento.cpersonatran = this.mcampos.cpersona;
        } else {
            this.rqMantenimiento.tipoidentipersonatran = 'C';
            this.rqMantenimiento.identipersonatran = null;
            this.rqMantenimiento.nombrepersonatran = null;
        }
        return true;
    }

    controlEspacio(event: KeyboardEvent) {
        if (event.key === ' ') {
            event.preventDefault();
        }
    }

    verificarEspaciosNombre(value: string): void {
        const trimmedValue = value.trim();
        this.rqMantenimiento.nombrepersonatran = trimmedValue;
    }
}
