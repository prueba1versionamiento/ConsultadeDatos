import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-contabiliza',
    templateUrl: '_contabiliza.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent, JasperModule]
})
export class ContabilizaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresocompra: any;

    @ViewChild('lovctacompra', { static: false })
    private lovctacompra: LovCuentasContablesComponent;

    @ViewChild(JasperComponent, { static: false })
    public jasper: JasperComponent;

    public sumadeb: any;

    public sumacred: any;

    public dif: any;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFactContabilizacion', 'TADQFACTCONTABILIZACION', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        this.llamarnuevo = false;
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.cfacturacompra = this.ingresocompra.comprobante.registro.pk.cfacturacompra;
        this.registro.pk.ccompania = this.ingresocompra.comprobante.registro.pk.ccompania;
        this.registro.permiteedicion = false;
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

    consultar() {
        //
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp);
        consulta.cantidad = 500;
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    actualizaDebitoCreditoConsulta() {
        for (const item of this.lregistros) {
            this.selectRegistro(item);
            this.registro.mdatos.debito = false;
            this.registro.mdatos.credito = false;
            if (this.registro.debito) {
                this.registro.mdatos.debito = true;
            } else {
                this.registro.mdatos.credito = true;
            }
            this.actualizar();
        };

        this.actualizaRegistrosOriginales();
    }

    actualizaDebitoCreditoGrabar() {
        for (const item of this.lregistros) {
            this.selectRegistro(item);
            if (this.registro.mdatos.debito) {
                this.registro.debito = true;
            } else {
                this.registro.debito = false;
            }
            this.actualizar();
        };
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        this.actualizaDebitoCreditoConsulta();
        this.sumaDebitosCreditos();
    }

    grabar(): void {
        //
    }

    validaGrabar() {
        let valido = true;
        for (const item of this.lregistros) {
            if (this.estaVacio(item.ccuenta)) {
                this.mostrarMensajeError('CUENTA CONTABLE REQUERIDA');
                valido = false;
                break;
            }
        };

        return valido;
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovCtaCompra(reg): void {
        this.selectRegistro(reg);

        this.lovctacompra.mfiltros.movimiento = true;
        if (!this.lovctacompra.consulto) {
            this.lovctacompra.consultar();
        }
        this.lovctacompra.showDialog();
    }

    fijarLovCtaCompra(reg: any): void {
        if (this.registro == null) {
            this.crearNuevo();
            this.registro.mdatos.debito = true;
        }
        this.registro.ccuenta = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
        this.registro.cmoneda = reg.registro.cmoneda;
        this.registro.permiteedicion = true;
        this.actualizar();
    }

    cambiaDebito(reg) {
        if (reg.mdatos.debito) {
            reg.mdatos.credito = false;
        } else {
            reg.mdatos.credito = true;
        }
        this.sumaDebitosCreditos();
    }

    cambiaCredito(reg) {
        if (reg.mdatos.credito) {
            reg.mdatos.debito = false;
        } else {
            reg.mdatos.debito = true;
        }
        this.sumaDebitosCreditos();
    }

    sumaDebitosCreditos() {
        this.sumadeb = 0;
        this.sumacred = 0;
        for (const item of this.lregistros) {
            const monto = this.estaVacio(item.monto) ? 0 : item.monto;
            if (item.mdatos.debito) {
                this.sumadeb = this.sumadeb + monto;
            } else {
                this.sumacred = this.sumacred + monto;
            }
        }
        this.dif = this.sumacred - this.sumadeb;

        this.sumadeb = this.sumadeb.toFixed(2);
        this.sumacred = this.sumacred.toFixed(2);
        this.dif = this.dif.toFixed(2);
    }

    descargarReporteComprobanteCompra(): void {
        this.jasper.nombreReporteJasper = '17/registro_contable_compra.jasper';
        this.jasper.nombreArchivo = 'COMPROBANTE-REGISTRO-CONTABLE-COMPRA-' + this.ingresocompra.comprobante.registro.pk.cfacturacompra;

        this.jasper.parametros.coperacion = String(this.ingresocompra.comprobante.registro.pk.cfacturacompra);
        this.jasper.generaReporteCore();
    }
}
