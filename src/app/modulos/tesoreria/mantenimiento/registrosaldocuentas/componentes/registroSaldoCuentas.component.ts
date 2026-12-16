import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovBancosComponent } from '@cima/modulos/tesoreria/lov/bancos/componentes/lov.bancos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-registro-saldos',
    templateUrl: 'registroSaldoCuentas.html',
    standalone: true,
    imports: [SharedModule, LovBancosComponent],
})
export class RegistroSaldoCuentasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovBancosComponent, { static: false })
    private lovbanco: LovBancosComponent;

    public lcuentas: SelectItem[] = [{ label: '...', value: null }];

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TtesSaldoCuentas', 'TSALDOS', false, false);
        this.componentehijo = this;
    }

    //sucursal;

    ngOnInit() {
        super.init(this.formFiltros);

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {

        const mantenimiento = super.getMantenimiento(1);

        if (mantenimiento.ins.length >= 1) {
            this.mostrarMensajeError('SE REQUIERE PRIMERO GRABAR EL NUEVO REGISTRO');
            return;
        }


        if (!this.validaFiltrosConsulta()) {
            return;
        }

        if (Number(this.registro.mdatos.saldo) == 0 || Number(this.registro.mdatos.saldo) == null) {
            this.mostrarMensajeError('INGRESE SALDO MAYOR A 0');
            return;
        }

        super.crearNuevo();

        this.registro.mdatos.nbanco = this.mcampos.nbanco;
        this.registro.cbanco = this.mfiltrosigual.cuenta.pk.cbanco;
        this.registro.numerocuenta = this.mfiltrosigual.cuenta.pk.numerocuenta;
        this.registro.cmodulo = this.mfiltrosigual.cuenta.mdatos.cModulo;
        this.registro.cproducto = this.mfiltrosigual.cuenta.mdatos.cProducto;
        this.registro.ctipoproducto = this.mfiltrosigual.cuenta.mdatos.cTipoProducto;
        this.registro.mdatos.tipoOperacion = this.mfiltrosigual.cuenta.mdatos.tipoOperacion;
        this.registro.cusuarioing = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.fingreso = new Date();
        this.registro.csucursal = this.mfiltrosigual.cuenta.csucursal;
        this.registro.saldo = this.registro.mdatos.saldo;
        this.registro.mdatos.nsucursal = this.obtenerEtiqueta(this.mfiltrosigual.cuenta.csucursal, this.lsucursales);
    }

    actualizar() {

        if (Number(this.registro.saldo) == 0) {
            this.mostrarMensajeError('INGRESE SALDO MAYOR A 0');
            return;
        }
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
        if (this.estaVacio(this.mcampos.cbanco)) {
            this.mostrarMensajeError('PARAMETRO REQUERIDO');
            return;
        }
        this.crearDtoConsulta();
        this.validaFiltros = false;
        super.consultar();
    }


    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();

        const mfiltroSaldos = { "cbanco": this.mfiltrosigual.cuenta.pk.cbanco, "numerocuenta": this.mfiltrosigual.cuenta.pk.numerocuenta };
        const consultaSaldos = super.crearConsulta('TtesSaldoCuentas', 'Y', 't.fingreso desc', null, null, mfiltroSaldos);
        consultaSaldos.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal and i.pk.ccompania = t.ccompania');
        consultaSaldos.addSubquery('TgenTipoProducto', 'nombre', 'tipoOperacion', 't.cmodulo = i.pk.cmodulo and t.cproducto = i.pk.cproducto and t.ctipoproducto = i.pk.ctipoproducto');

        this.addConsultaPorAlias(this.alias, consultaSaldos);
        consultaSaldos.cantidad = 50;

        return consultaSaldos;
    }

    private fijarFiltrosConsulta() {
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    grabar(): void {

        const mantenimiento = super.getMantenimiento(1);
        if (mantenimiento.ins.length == 0 && mantenimiento.del.length == 0 && mantenimiento.upd.length == 0) {
            this.mostrarMensajeError('NO EXISTE NINGUNA TRANSACCIÓN A EJECUTAR');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento

        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }


    public postCommit(resp: any) {
        if (resp.cod == 'OK') {
            this.consultar();
            super.postCommitEntityBean(resp);
            this.mostrarMensajeSuccess("TRANSACCIÓN FINALIZADA CORRECTAMENTE")
        }
    }

    mostrarLovBancos(): void {
        this.lovbanco.showDialog();
    }

    fijarLovBancos(reg: any): void {

        this.lregistros = [];
        this.lcuentas = [{ label: '...', value: null }];

        if (this.mfiltros.cuenta != undefined || this.mfiltros.cuenta != '') {
            this.mfiltrosigual.cuenta = '';
        }

        if (this.mcampos.csucursal != undefined || this.mcampos.csucursal != '') {
            this.mcampos.csucursal = '';
        }

        if (reg.registro !== undefined) {
            this.mcampos.cbanco = reg.registro.pk;
            this.mcampos.nbanco = reg.registro.nombre;
        }
    }

    postQueryCatalogos(resp) {

        this.lcuentas = [{ label: '...', value: null }];

        if (resp.CUENTAS != undefined) {
            resp.CUENTAS.forEach(element => {
                this.lcuentas.push({
                    label: element.pk.numerocuenta, value: element
                });
            });
        }
    }

    consultarCatalogosCuentas(): void {
        if (this.estaVacio(this.mcampos.cbanco)) {
            this.mostrarMensajeError('PARAMETRO REQUERIDO');
            return;
        }
        this.encerarConsultaCatalogos();

        this.lregistros = [];

        const mfiltroEspecie = { "t.pk.cbanco =": this.mcampos.cbanco, "t.csucursal=": this.mcampos.csucursal, "tv.pk=": "t.pk.numerocuenta", 'tv.cmodulo = ': 'ttp.pk.cmodulo ', 'tv.cproducto =': ' ttp.pk.cproducto', 'tv.ctipoproducto =': ' ttp.pk.ctipoproducto' };
        const consultarCuentas = super.crearConsulta("TvisOperacion tv , TgenTipoProducto ttp , TcajBancoCuentas", 'Y', 't.pk.numerocuenta', {}, mfiltroEspecie);
        consultarCuentas.addSubquery('TgenTipoProducto', 'nombre', 'tipoOperacion', 'tv.cmodulo = i.pk.cmodulo and tv.cproducto = i.pk.cproducto and tv.ctipoproducto = i.pk.ctipoproducto');
        consultarCuentas.addSubquery('TgenTipoProducto', 'pk.cmodulo', 'cModulo', 'tv.cmodulo = i.pk.cmodulo and tv.cproducto = i.pk.cproducto and tv.ctipoproducto = i.pk.ctipoproducto');
        consultarCuentas.addSubquery('TgenTipoProducto', 'pk.cproducto', 'cProducto', 'tv.cmodulo = i.pk.cmodulo and tv.cproducto = i.pk.cproducto and tv.ctipoproducto = i.pk.ctipoproducto');
        consultarCuentas.addSubquery('TgenTipoProducto', 'pk.ctipoproducto', 'cTipoProducto', 'tv.cmodulo = i.pk.cmodulo and tv.cproducto = i.pk.cproducto and tv.ctipoproducto = i.pk.ctipoproducto');
        consultarCuentas.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal and i.pk.ccompania = 1');

        consultarCuentas.cantidad = 50;
        this.addConsultaCatalogos('CUENTAS', consultarCuentas, this.lcuentas, super.llenaListaCatalogo, 'pk.numerocuenta');
        this.ejecutarConsultaCatalogos();
    }

    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        this.ejecutarConsultaCatalogos();
    }
}
