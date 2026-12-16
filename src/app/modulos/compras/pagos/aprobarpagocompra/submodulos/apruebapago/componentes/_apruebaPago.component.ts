import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-aprueba-pago',
    templateUrl: '_apruebaPago.html',
    standalone: true,
    imports: [SharedModule]
})
export class ApruebaPagoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresocompra: any;

    public lestadopago: SelectItem[] = [{ label: '...', value: null }];

    mostrarDialogoCuentaBancaria = false;

    mostrarDialogoCheque = false;

    mostrarDialogoDebito = false;

    totalAPagar = 0;

    totalPagado = 0;

    totalPendiente = 0;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqPago', 'REGISTROPAGOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        //
    }

    cancelar() {
        super.cancelar();
        this.mostrarDialogoCuentaBancaria = false;
        this.mostrarDialogoCheque = false;
        this.mostrarDialogoDebito = false;
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);

        if (this.registro.ctipopago == 1 || this.registro.ctipopago == 2 || this.registro.ctipopago == 5) {
            this.mostrarDialogoCuentaBancaria = true;
        } else if (this.registro.ctipopago == 3) {
            this.mostrarDialogoCheque = true;
        } else if (this.registro.ctipopago == 4) {
            this.mostrarDialogoDebito = true;
        }
    }

    consultar() {
        this.lconsulta = [];
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 'fingreso', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 100;
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipocuenta', 'i.pk.ccatalogo = t.tipocuentaccatalogo and i.pk.cdetalle = t.tipocuentacdetalle');
        consulta.addSubquery('TadqTipoPago', 'nombre', 'ntipopago', 'i.pk = t.ctipopago');
        consulta.addSubquery('TadqEstadoPago', 'nombre', 'nestadopago', 'i.pk = t.cestadopago');
        consulta.addSubquery('TcajBanco', 'nombre', 'nbancoorigen', 'i.pk = t.cbancoorigen');
        consulta.addSubquery('TcomSpiParticipantes', 'nombre', 'nbancodestino', 'i.pk = t.cbancodestino');
        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        // this.mfiltrosigual.esanticipo = false;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.crearnuevoRegistro();
        this.sumaTotalPagos();
    }

    grabar(): void {
        //
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);

        if (resp.cod == 'OK') {
            this.ingresocompra.consultar();
        }
    }

    public aprobarPago(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea aprobar el pago?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.ingresocompra.rqMantenimiento.cautorizaniega = 'A';
                this.selectRegistro(reg);
                this.registro.mdatos.cusuarioautoriza = this.appService.dtoServicios.mradicacion.cusuario;
                this.actualizar();

                this.mostrarDialogoCuentaBancaria = false;
                this.mostrarDialogoCheque = false;
                this.mostrarDialogoDebito = false;

                this.ingresocompra.grabar();
            }
        });
    }

    public anularPago(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea anular el pago?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.ingresocompra.rqMantenimiento.cautorizaniega = 'N';
                this.selectRegistro(reg);
                this.registro.mdatos.cusuarioanula = this.appService.dtoServicios.mradicacion.cusuario;
                this.actualizar();

                this.mostrarDialogoCuentaBancaria = false;
                this.mostrarDialogoCheque = false;
                this.mostrarDialogoDebito = false;

                this.ingresocompra.grabar();
            }
        });
    }

    sumaTotalPagos() {
        this.totalAPagar = 0;
        this.totalPagado = 0;
        for (const item of this.lregistros) {
            if (item.cestadopago == 'ANU' || item.cestadopago == 'RCH') {
                continue;
            }
            if (!this.estaVacio(this.registro.idreg) && this.registro.idreg == item.idreg) {
                continue;
            }
            if (item.cestadopago == 'PAG') {
                this.totalPagado += item.monto;
            } else {
                this.totalAPagar += item.monto;
            }
        }

        this.totalPendiente = CimaUtil.redondear(this.ingresocompra.comprobante.registro.totalapagar - this.totalPagado - this.totalAPagar);
    }
}
