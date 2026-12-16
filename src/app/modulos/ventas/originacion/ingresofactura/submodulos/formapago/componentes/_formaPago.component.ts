import { ConfirmationService, SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-fact-forma-pago',
    templateUrl: '_formaPago.html',
    standalone: true,
    imports: [SharedModule]
})
export class FormaPagoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoventa: any;

    public ltipopago: SelectItem[] = [{ label: '...', value: null }];

    public linstfinanciera: SelectItem[] = [{ label: '...', value: null }];

    public lbancoscoop: SelectItem[] = [{ label: '...', value: null }];

    public lcuentasbancototal: any[] = [];

    public lcuentasbanco: SelectItem[] = [];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvenFacturaFormaPago', 'TVENFACTURAFORMAPAGO', false, true);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk.ccompania = this.ingresoventa.comprobante.registro.pk.ccompania;
        this.registro.ctipopago = 4;
        this.registro.cestadopago = 'PEN';
        this.registro.mdatos.nestadopago = 'PENDIENTE';
        this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');

        if (!this.estaVacio(this.ingresoventa.comprobante.registro.pk.cfactura)) {
            this.registro.pk.cfactura = this.ingresoventa.comprobante.registro.pk.cfactura;
        }

        if (this.estaVacio(this.registro.monto) || this.registro.monto <= 0) {
            this.registro.monto = this.ingresoventa?.comprobante?.registro?.totalacobrar;
        }

        console.log('tipo de pago en el registro: ', this.registro.ctipopago);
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
        this.filtrarCuentasBanco();
    }

    consultar() {
        if (this.estaVacio(this.mfiltros.pk_cfactura)) {
            return;
        }
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfactura', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenUnidadMedida', 'nombre', 'nunidadmedida', 'i.pk = t.cmedidatiempo');
        consulta.addSubquery('TvenTipoPago', 'nombre', 'ntipopago', 'i.pk = t.ctipopago');
        consulta.addSubquery('TvenTipoPago', 'cformapago', 'cformapago', 'i.pk = t.ctipopago');
        consulta.addSubquery('TtrbFormaPago', 'nombre', 'nformapago', 'i.pk = (select tp.cformapago from TvenTipoPago tp where tp.pk=t.ctipopago)');
        consulta.addSubquery('TvenEstadoPago', 'nombre', 'nestadopago', 'i.pk = t.cestadopago');
        consulta.addSubquery('TcajBanco', 'nombre', 'nbancocuenta', 'i.pk = t.cbancocuenta');
        consulta.addSubquery('TcomSpiParticipantes', 'nombre', 'nbancotarjeta', 'i.pk = t.cbancotarjeta');
        consulta.addSubquery('TcomSpiParticipantes', 'nombre', 'nbancocheque', 'i.pk = t.cbancocheque');

        consulta.cantidad = 50;
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltrosigual.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        if (!['BOR'].includes(this.ingresoventa.comprobante.registro.cestatus)) {
            this.editarorg = false;
            this.editable = false;
        }
    }

    grabar(): void {
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    cambiaTipoPago() {
        this.registrarEtiqueta(this.registro, this.ltipopago, 'ctipopago', 'ntipopago');

        // tranf bancaria
        if ([4].includes(this.registro.ctipopago)) {
            this.registro.cbancotarjeta = null;
            this.registro.nomtarjeta = null;
            this.registro.numtarjeta = null;

            this.registro.cbancocheque = null;
            this.registro.numcheque = null;
        }
        // tarjeta cred/deb
        else if ([2, 3].includes(this.registro.ctipopago)) {
            this.registro.cbancocuenta = null;
            this.registro.numerocuenta = null;

            this.registro.cbancocheque = null;
            this.registro.numcheque = null;
        }
        //cheque
        else if ([5].includes(this.registro.ctipopago)) {
            this.registro.cbancotarjeta = null;
            this.registro.nomtarjeta = null;
            this.registro.numtarjeta = null;

            this.registro.cbancocuenta = null;
            this.registro.numerocuenta = null;
        }
        //efectivo
        else if ([1].includes(this.registro.ctipopago)) {
            this.registro.cbancotarjeta = null;
            this.registro.nomtarjeta = null;
            this.registro.numtarjeta = null;

            this.registro.cbancocuenta = null;
            this.registro.numerocuenta = null;

            this.registro.cbancocheque = null;
            this.registro.numcheque = null;
        }
    }

    public filtrarCuentasBanco() {
        this.registrarEtiqueta(this.registro, this.lbancoscoop, 'cbancocuenta', 'nbancocuenta');

        this.lcuentasbanco = [];
        for (const reg of this.lcuentasbancototal) {
            if (reg.pk.cbanco === Number(this.registro.cbancocuenta) && reg.csucursal == this.ingresoventa.comprobante.registro.csucursal && reg.cagencia == this.ingresoventa.comprobante.registro.cagencia) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancocuenta) && this.ingresoventa.comprobante.registro.csucursal == 99 && reg.csucursal == 1) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancocuenta) && reg.pk.cbanco == this.ingresoventa.mcampos.cbancobce) {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            } else if (reg.pk.cbanco === Number(this.registro.cbancocuenta) && reg.pk.numerocuenta == '3000641358') {
                this.lcuentasbanco.push({ label: reg.pk.numerocuenta + ' - ' + reg.mdatos.nsucursal, value: reg.pk.numerocuenta });
            }
        }

        this.lcuentasbanco.unshift({ label: '...', value: null });
    }

    realizarPago(reg) {
        this.confirmationService.confirm({
            message: 'Está seguro que desea ejecutar el pago?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                const rqMant: any = new Object();
                rqMant.CODMODULOORIGEN = this.mod;
                rqMant.CODTRANSACCIONORIGEN = this.tran;
                rqMant.cmodulo = 15;
                rqMant.ctransaccion = 15;
                rqMant.cfactura = reg.pk.cfactura;
                rqMant.csecuenciapago = reg.pk.csecuencia;

                this.appService.dtoServicios.ejecutarRestMantenimiento(rqMant, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
                    resp => {
                        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                        if (resp.cod == 'OK') {
                            this.consultar();
                            this.ingresoventa.movContab.consultar();
                        }
                    },
                    error => {
                        this.appService.dtoServicios.manejoError(this.tabid, error);
                        this.grabo = false;
                    }
                );
            }
        });
    }
}
