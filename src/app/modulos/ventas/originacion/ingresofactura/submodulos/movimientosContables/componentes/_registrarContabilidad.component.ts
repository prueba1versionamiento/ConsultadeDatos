import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-registrar-contab',
    templateUrl: '_registrarContabilidad.html',
    standalone: true,
    imports: [SharedModule, LovCuentasContablesComponent]
})
export class RegistrarContabilidadComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoventa: any;

    @ViewChild('lovctacompra', { static: false })
    private lovctacompra: LovCuentasContablesComponent;

    @ViewChild('lovctasucursal', { static: false })
    private lovctasucursal: LovCuentasContablesComponent;

    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    public sumadeb: any;

    public sumacred: any;

    public dif: any;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvenFactContabilizacion', 'TVENFACTCONTABILIZACION', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        this.mod = 15;
        this.tran = 12;
        this.llamarnuevo = false;
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.cfactura = this.ingresoventa.comprobante.registro.pk.cfactura;
        this.registro.pk.ccompania = this.ingresoventa.comprobante.registro.pk.ccompania;
        this.registro.permiteedicion = false;
    }

    actualizar() {
        super.actualizar();
        this.registrarEtiqueta(this.registro, this.ingresoventa.infGeneral.lsucursales, 'csucursal', 'nsucursal');
    }

    eliminar() {
        super.eliminar();
        this.sumaDebitosCreditos();
    }

    eliminarRegistroContabilidad(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro de eliminar?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.selectRegistro(reg);
                this.eliminar();
            }
        });
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.lconsulta = [];
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfactura', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 500;
        consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.ccuenta and i.pk.ccompania = t.pk.ccompania');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.pk.ccompania and i.pk.csucursal = t.csucursal');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    public consultaParamContabilizacion(): void {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONSPARAMCONTABVENTA';
        rqConsulta.cfactura = this.ingresoventa.comprobante.registro.pk.cfactura;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }

                    if (this.estaVacio(resp.lparamcontabilidad)) {
                        return;
                    }

                    for (const item of this.lregistros) {
                        this.selectRegistro(item);
                        this.eliminar();
                    }

                    let lparamcontabilidad = resp.lparamcontabilidad;
                    for (const item of lparamcontabilidad) {
                        this.crearNuevo();
                        this.mostrarDialogoGenerico = false;
                        this.registro.csaldo = item.csaldo;
                        this.registro.ccuenta = item.ccuenta;
                        this.registro.mdatos.ncuenta = item.ncuenta;
                        this.registro.cdetalle = item.cdetalle;
                        this.registro.cimpuesto = item.cimpuesto;
                        this.registro.cmoneda = item.cmoneda;
                        this.registro.debito = item.debito;
                        this.registro.nombre = item.nombre;
                        this.registro.porcentaje = item.porcentaje;
                        this.registro.csaldo = item.csaldo;
                        this.registro.monto = item.monto;
                        this.registro.permiteedicion = item.permiteedicion;
                        this.actualizar();
                    }

                    this.actualizaDebitoCreditoConsulta();

                    this.sumaDebitosCreditos();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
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

        this.selectRegistro(null);
        this.mostrarDialogoGenerico = null;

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

        if (this.estaVacio(this.lregistros)) {
            this.consultaParamContabilizacion();
        } else {
            this.actualizaDebitoCreditoConsulta();
        }

        this.sumaDebitosCreditos();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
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
        if (resp.cod == 'OK') {
            this.contabilizarFactura();
        }
    }

    contabilizarFactura() {
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.CODMODULOORIGEN = this.mod;
        metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        metadataMantenimiento.cmodulo = 15;
        metadataMantenimiento.ctransaccion = 13;
        metadataMantenimiento.cfactura_venta_pk = this.ingresoventa.comprobante.registro.pk.cfactura;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    this.ingresoventa.principal.consultar();
                    this.ingresoventa.movContab.cerrarPrevizualizaContabilidad();
                    this.ingresoventa.movContab.consultar();

                    this.ingresoventa.comprobante.registro.cestatus = 'CON';
                    // Desabilitar
                    this.ingresoventa.detalle.habilitaringresodetalle = false;
                    this.ingresoventa.infGeneral.accionesEditar.mostrarEditar = false;
                    this.ingresoventa.infGeneral.editarorg = false;
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    reiniciarParametrizacionContabilidad() {
        this.confirmationService.confirm({
            message: 'Está seguro de reiniciar el registro contable?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.consultaParamContabilizacion();
            }
        });
    }

    mostrarLovCtaCompra(reg): void {
        this.selectRegistro(reg);
        this.mostrarDialogoGenerico = false;

        this.lovctacompra.mfiltros.movimiento = true;
        if (!this.lovctacompra.consulto) {
            this.lovctacompra.consultar();
        }
        this.lovctacompra.showDialog();
    }

    fijarLovCtaCompra(reg: any): void {
        if (this.registro == null) {
            this.crearNuevo();
            this.mostrarDialogoGenerico = false;
            this.registro.mdatos.debito = true;
        }
        this.registro.ccuenta = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
        this.registro.cmoneda = reg.registro.cmoneda;
        this.registro.permiteedicion = true;
        this.actualizar();
    }

    mostrarLovCtaCompraSucursal(): void {
        this.lovctasucursal.mfiltros.movimiento = true;
        if (!this.lovctasucursal.consulto) {
            this.lovctasucursal.consultar();
        }
        this.lovctasucursal.showDialog();
    }

    fijarLovCtaCompraSucursal(reg: any): void {
        this.registro.ccuenta = reg.registro.pk.ccuenta;
        this.registro.mdatos.ncuenta = reg.registro.nombre;
        this.registro.cmoneda = reg.registro.cmoneda;
        this.registro.permiteedicion = true;
        this.registro.mdatos.debito = true;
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
}
