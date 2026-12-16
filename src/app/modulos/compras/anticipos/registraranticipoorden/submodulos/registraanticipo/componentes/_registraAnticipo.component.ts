import { SelectItem, ConfirmationService, MenuItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCuentasProveedorComponent } from '@cima/modulos/proveedores/lov/cuentasproveedor/componentes/lov.cuentasProveedor.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { MenuModule } from 'primeng/menu';

@Component({
    selector: 'app-registra-anticipo',
    templateUrl: '_registraAnticipo.html',
    standalone: true,
    imports: [SharedModule, LovCuentasProveedorComponent, MenuModule]
})
export class RegistraAnticipoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoordencompra: any;

    @ViewChild('lovcuentasproveedorinterna', { static: false })
    private lovcuentasproveedorinterna: LovCuentasProveedorComponent;

    @ViewChild('lovcuentasproveedorexternacash', { static: false })
    private lovcuentasproveedorexternacash: LovCuentasProveedorComponent;

    @ViewChild('lovcuentasproveedorexternaspi', { static: false })
    private lovcuentasproveedorexternaspi: LovCuentasProveedorComponent;

    public ltipopago: SelectItem[] = [{ label: '...', value: null }];

    public linstfinanciera: SelectItem[] = [{ label: '...', value: null }];

    public ltipocuenta: SelectItem[] = [{ label: '...', value: null }];

    public lestadopago: SelectItem[] = [{ label: '...', value: null }];

    public lcuentasbancototal: any[] = [];

    public lcuentasbanco: SelectItem[] = [{ label: '...', value: null }];

    accionespagos: MenuItem[];

    mostrarDialogoCuentaBancaria = false;

    mostrarDialogoCheque = false;

    totalAPagar = 0;

    totalPagado = 0;

    totalPendiente = 0;

    comentario;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'TadqPago', 'REGISTROPAGOS', false, false);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();

        this.accionespagos = [
            {
                label: 'Acreditación a cuenta', icon: 'fa fa-money', command: () => {
                    if (this.estaVacio(this.ingresoordencompra.orden.registro.pk.cordencompra)) {
                        this.mostrarMensajeError('ELIGA UNA ORDEN DE COMPRA');
                        return;
                    }
                    this.mostrarLovCuentasProveedorInterna();
                }
            },
            {
                label: 'Transferencia interbancaria - Cash Managment', icon: 'fa fa-window-restore', command: () => {
                    if (this.estaVacio(this.ingresoordencompra.orden.registro.pk.cordencompra)) {
                        this.mostrarMensajeError('ELIGA UNA ORDEN DE COMPRA');
                        return;
                    }
                    this.mostrarLovCuentasProveedorExternaCash();
                }
            },
            {
                label: 'Transferencia interbancaria - SPI', icon: 'fa fa-bank', command: () => {
                    if (this.estaVacio(this.ingresoordencompra.orden.registro.pk.cordencompra)) {
                        this.mostrarMensajeError('ELIGA UNA ORDEN DE COMPRA');
                        return;
                    }
                    this.mostrarLovCuentasProveedorExternaSpi();
                }
            },
            {
                label: 'Pago en cheque', icon: 'fa fa-address-card-o', command: () => {
                    if (this.estaVacio(this.ingresoordencompra.orden.registro.pk.cordencompra)) {
                        this.mostrarMensajeError('ELIGA UNA ORDEN DE COMPRA');
                        return;
                    }
                    this.mostrarDialogoPagoCheque();
                }
            }
        ];
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cordencompra = this.ingresoordencompra.orden.registro.pk.cordencompra;
        this.registro.ccompania = this.ingresoordencompra.orden.registro.pk.ccompania;
        this.registro.cpersonaproveedor = this.ingresoordencompra.personaDetalleComponent.registro.pk.cpersona;
        this.registro.esanticipo = true;
        this.registro.cestadopago = 'ING';

        this.registrarEtiqueta(this.registro, this.lestadopago, 'cestadopago', 'nestadopago');
    }

    actualizar() {
        this.sumaTotalPagos();
        let montopendiente = CimaUtil.redondear(this.ingresoordencompra.orden.registro.totalapagar - this.totalPagado);
        let montoapagar = CimaUtil.redondear(this.totalAPagar + this.registro.monto);
        if (montoapagar > montopendiente) {
            this.mostrarMensajeError(`EL MONTO TOTAL A PAGAR: [${montoapagar}] SOBREPASA EL VALOR PENDIENTE DE LA FACTURA: [${montopendiente}]`);
            return;
        }

        super.actualizar();
        this.mostrarDialogoCuentaBancaria = false;
        this.mostrarDialogoCheque = false;

        this.crearnuevoRegistro(); // inicializa
        this.sumaTotalPagos();
    }

    eliminar() {
        super.eliminar();
        this.mostrarDialogoCuentaBancaria = false;
        this.mostrarDialogoCheque = false;

        this.sumaTotalPagos();
    }

    cancelar() {
        super.cancelar();
        this.mostrarDialogoCuentaBancaria = false;
        this.mostrarDialogoCheque = false;

        this.crearnuevoRegistro(); // inicializa
        this.sumaTotalPagos();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);

        if (this.registro.ctipopago == 1 || this.registro.ctipopago == 2 || this.registro.ctipopago == 5) {
            this.mostrarDialogoCuentaBancaria = true;
        } else if (this.registro.ctipopago == 3) {
            this.mostrarDialogoCheque = true;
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
            this.alertService.mostrarAlerta('PAGO REGISTRADO CON ÉXITO', true);
            this.ingresoordencompra.consultar();
        }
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
            if (item.cestadopago == 'PAG' || item.cestadopago == 'DVG') {
                this.totalPagado += item.monto;
            } else {
                this.totalAPagar += item.monto;
            }
        }

        this.totalPendiente = CimaUtil.redondear(this.ingresoordencompra.orden.registro.totalapagar - this.totalPagado - this.totalAPagar);
    }

    mostrarLovCuentasProveedorInterna(): void {
        this.lovcuentasproveedorinterna.mfiltrosigual.cpersona = this.ingresoordencompra.personaDetalleComponent.registro.pk.cpersona;
        this.lovcuentasproveedorinterna.mfiltrosigual.esexterna = false;
        this.lovcuentasproveedorinterna.consultar();
        this.lovcuentasproveedorinterna.showDialog();
    }

    fijarLovCuentasProveedorInterna(reg: any): void {
        if (reg.registro !== undefined) {
            if (!this.ingresoordencompra.orden.lformapagoseleccionadas.includes(2)) {
                this.mostrarMensajeError('FORMA DE PAGO NO PERMITIDA');
                return;
            }

            this.crearNuevo();
            this.registro.ctipopago = 2;
            this.registro.tipocuentaccatalogo = reg.registro.tipocuentaccatalogo;
            this.registro.tipocuentacdetalle = reg.registro.tipocuentacdetalle;
            this.registro.monto = this.ingresoordencompra.orden.registro.totalapagar - this.ingresoordencompra.orden.registro.totalabonado;

            this.registro.cbancodestino = reg.registro.cbancodestino;
            this.registro.cuentabancodest = reg.registro.cuentabanco;
            this.registro.mdatos.nbancodestino = reg.registro.mdatos.nbancodestino;
            this.registro.comentario = reg.registro.comentario;

            this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');
            this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');

            this.mostrarDialogoCuentaBancaria = true;
        }
    }

    mostrarLovCuentasProveedorExternaCash(): void {
        this.lovcuentasproveedorexternacash.mfiltrosigual.cpersona = this.ingresoordencompra.personaDetalleComponent.registro.pk.cpersona;
        this.lovcuentasproveedorexternacash.mfiltrosigual.esexterna = true;
        this.lovcuentasproveedorexternacash.consultar();
        this.lovcuentasproveedorexternacash.showDialog();
    }

    fijarLovCuentasProveedorExternaCash(reg: any): void {
        if (reg.registro !== undefined) {
            if (!this.ingresoordencompra.orden.lformapagoseleccionadas.includes(1)) {
                this.mostrarMensajeError('FORMA DE PAGO NO PERMITIDA');
                return;
            }

            this.crearNuevo();
            this.registro.ctipopago = 1;
            this.registro.tipocuentaccatalogo = reg.registro.tipocuentaccatalogo;
            this.registro.tipocuentacdetalle = reg.registro.tipocuentacdetalle;
            this.registro.monto = this.ingresoordencompra.orden.registro.totalapagar - this.ingresoordencompra.orden.registro.totalabonado;

            this.registro.cbancodestino = reg.registro.cbancodestino;
            this.registro.cuentabancodest = reg.registro.cuentabanco;
            this.registro.mdatos.nbancodestino = reg.registro.mdatos.nbancodestino;
            this.registro.comentario = reg.registro.comentario;

            this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');
            this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');

            this.mostrarDialogoCuentaBancaria = true;
        }
    }

    mostrarLovCuentasProveedorExternaSpi(): void {
        this.lovcuentasproveedorexternaspi.mfiltrosigual.cpersona = this.ingresoordencompra.personaDetalleComponent.registro.pk.cpersona;
        this.lovcuentasproveedorexternaspi.mfiltrosigual.esexterna = true;
        this.lovcuentasproveedorexternaspi.consultar();
        this.lovcuentasproveedorexternaspi.showDialog();
    }

    fijarLovCuentasProveedorExternaSpi(reg: any): void {
        if (reg.registro !== undefined) {
            if (!this.ingresoordencompra.orden.lformapagoseleccionadas.includes(5)) {
                this.mostrarMensajeError('FORMA DE PAGO NO PERMITIDA');
                return;
            }

            this.crearNuevo();
            this.registro.ctipopago = 5;
            this.registro.tipocuentaccatalogo = reg.registro.tipocuentaccatalogo;
            this.registro.tipocuentacdetalle = reg.registro.tipocuentacdetalle;
            this.registro.monto = this.ingresoordencompra.orden.registro.totalapagar - this.ingresoordencompra.orden.registro.totalabonado;

            let cbancoorigen = this.ingresoordencompra.mcampos.cbancobce;
            this.registro.cbancoorigen = cbancoorigen;
            this.filtrarCuentasBancoOrigen();
            for (const reg of this.lcuentasbancototal) {
                if (reg.pk.cbanco === Number(this.registro.cbancoorigen)) {
                    this.registro.cuentabancoorg = reg.pk.numerocuenta;
                    break;
                }
            }

            this.registro.cbancodestino = reg.registro.cbancodestino;
            this.registro.cuentabancodest = reg.registro.cuentabanco;
            this.registro.mdatos.nbancodestino = reg.registro.mdatos.nbancodestino;
            this.registro.comentario = reg.registro.comentario;

            this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');
            this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');

            this.mostrarDialogoCuentaBancaria = true;
        }
    }

    mostrarDialogoPagoCheque() {
        if (!this.ingresoordencompra.orden.lformapagoseleccionadas.includes(3)) {
            this.mostrarMensajeError('FORMA DE PAGO NO PERMITIDA');
            return;
        }

        this.crearNuevo();
        this.registro.ctipopago = 3;
        this.registro.tipocuentaccatalogo = 14;
        this.registro.tipocuentacdetalle = '2';
        this.registro.monto = this.ingresoordencompra.orden.registro.totalapagar - this.ingresoordencompra.orden.registro.totalabonado;
        this.registro.comentario = this.comentario;

        this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');
        this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');

        this.mostrarDialogoCheque = true;
    }

    public filtrarCuentasBancoOrigen() {
        this.registrarEtiqueta(this.registro, this.linstfinanciera, 'cbancoorigen', 'nbancoorigen');

        this.lcuentasbanco = [{ label: '...', value: null }];
        for (const reg of this.lcuentasbancototal) {
            if (reg.pk.cbanco === Number(this.registro.cbancoorigen) && reg.csucursal == this.ingresoordencompra.orden.registro.csucursal && reg.cagencia == this.ingresoordencompra.orden.registro.cagencia) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancoorigen) && this.ingresoordencompra.orden.registro.csucursal == 99 && reg.csucursal == 1) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancoorigen) && reg.pk.cbanco == this.ingresoordencompra.mcampos.cbancobce) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancoorigen) && reg.pk.numerocuenta == '3000641358') {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            }
        }
    }
}
