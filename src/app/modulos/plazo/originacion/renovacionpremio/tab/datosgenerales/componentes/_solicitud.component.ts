import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TipoProductoComponent } from '../../../../../../generales/tipoproducto/componentes/tipoProducto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-solicitud',
    template: '',
    standalone: true,
    imports: [SharedModule]
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('ejecutivo', { static: false })
    private lovUsuarioEjecutivo: LovUsuariosComponent;

    public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
    public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
    public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];

    public lproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltipoproductototal: any = [];

    public pagoVencimiento = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TplaSolicitud', 'TPLASOLICITUD', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        //this.mcampos.camposfecha.finiciopagos = null;

        this.mcampos.camposfecha.faprobacion = null;
        this.mcampos.camposfecha.fapertura = null;
        this.mcampos.camposfecha.fvencimiento = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.registro.cmodulo = 6;
        this.registro.cmoneda = 'USD';
        this.registro.monto = 0;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
        if (this.registro.cproducto !== undefined && this.registro.cproducto !== null) {
            this.fijarListaTipoProducto(this.registro.cproducto);
        }
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        if (this.estaVacio(this.mfiltros.coperacion)) {
            return false;
        }
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTAOPERACIONPLAZO';
        this.rqConsulta.coperacion = this.mfiltros.coperacion;
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona ');
        consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuarioejecutivo and i.pk.ccompania = t.ccompania)');

        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    habilitarEdicion() {
        if (this.estaVacio(this.mfiltros.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return false;
        }
        if (!this.validaFiltrosRequeridos()) {
            return false;
        }
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        /*if (this.mfiltros.pk !== 0) {
            this.fijarListaTipoProducto(this.registro.cproducto);
        }*/

        if (resp.cod !== 'OK') {
            return;
        }
        const moperacion = resp.OPERACION != null ? resp.OPERACION[0] : null;
        const mtcaroperacion = resp.TPLAOPERACION != null ? resp.TPLAOPERACION[0] : null;

        super.crearnuevoRegistro();
        this.registro = Object.assign(this.registro, moperacion, mtcaroperacion);
        this.generaCamposFechaRegistro(this.registro);

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }

    mostrarLovEjecutivo(): void {
        this.lovUsuarioEjecutivo.showDialog();
    }

    public fijarLovEjecutivo(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cusuarioejecutivo = reg.registro.mdatos.cusuario;
            this.registro.mdatos.nejecutivo = reg.registro.mdatos.npersona;
        }
    }

    public actualizaFrecuencia() {
        this.registro.numerocuotas = null;
        this.registro.plazo = null;
        if (!this.estaVacio(this.registro.cfrecuecia) && this.registro.cfrecuecia === 0) {
            this.pagoVencimiento = true;
            this.registro.numerocuotas = 1;
        } else {
            this.pagoVencimiento = false;
        }
    }

    public actualizaRenovacion() {
        if (!this.estaVacio(this.registro.renovable) && this.registro.renovable === false) {
            this.registro.capitalizaintereses = false;
        }
    }

    limpiar() {
        this.registro.ctipoproducto = null;
        if (this.ltipoproducto.length > 1) {
            this.ltipoproducto = [{ label: '...', value: null }];
        }
        this.registro.cfrecuecia = null;
        this.registro.ctabla = null;
        this.registro.cbasecalculo = null;
        this.registro.tasa = null;
    }

    public mostrar(event: any): any {
        if (this.estaVacio(this.registro.ctipoproducto)) {
            return;
        }
        this.consultarDatosProducto();
    }

    /**
     * Consuta informacion del producto de cartera.
     */
    public cambiarTipoProducto(event: any): any {
        if (this.registro.cproducto === undefined || this.registro.cproducto === null) {
            this.limpiar();
            return;
        }
        this.fijarListaTipoProducto(Number(event.value));
        this.llenaListaTipoProductoDefault(this.ltipoproducto, this.componentehijo);
        this.consultarDatosProducto();
    }

    fijarListaTipoProducto(cproducto: any) {
        if (this.ltipoproducto.length > 1) {
            this.ltipoproducto = [{ label: '...', value: null }];
        }

        //  this.ltipoproducto.push({ label: '...', value: null });
        for (const i in this.ltipoproductototal) {
            if (this.ltipoproductototal.hasOwnProperty(i)) {
                const reg: any = this.ltipoproductototal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.cproducto === Number(cproducto)) {
                    this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
                }
            }
        }
    }

    public llenaListaTipoProductoDefault(pLista: any, componentehijo = null) {
        if (pLista.length === 0) {
            this.limpiar();
            componentehijo.mostrarMensajeError('NO EXISTE DATOS DE TIPO PRODUCTO PARA EL PRODUCTO SELECCIONADO');
            return;
        }
        componentehijo.registro.ctipoproducto = pLista[0].value;
    }

    public consultarDatosProducto() {
        const tipoProductoComponent = new TipoProductoComponent(this.router, this.appService);
        tipoProductoComponent.mfiltros.pk_cmodulo = 6;
        tipoProductoComponent.mfiltros.pk_cproducto = this.registro.cproducto;
        tipoProductoComponent.mfiltros.pk_ctipoproducto = this.registro.ctipoproducto;
        tipoProductoComponent.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOPLAZO';
        tipoProductoComponent.rqConsulta.cmoneda = 'USD';
        const contipoProducto = tipoProductoComponent.crearDtoConsulta();

        this.appService.dtoServicios.ejecutarConsultaRest(tipoProductoComponent.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    // this.manejaRespuestaDatosProducto(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**Manejo respuesta de ejecucion de login. */
    private manejaRespuestaDatosProducto(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
            const tp = resp.TIPOPRODUCTO[0];
            this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
            this.registro.ctabla = tp.mdatos.ctabla;
            this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
            this.registro.tasa = tp.mdatos.tasa;
        }
    }

    public sumarMontos() {
        this.registro.monto = 0;
        if (!isNaN(this.registro.efectivo)) {
            this.registro.monto = this.registro.monto + this.registro.efectivo;
        }
        if (!isNaN(this.registro.cheques)) {
            this.registro.monto = this.registro.monto + this.registro.cheques;
        }
        if (!isNaN(this.registro.debito)) {
            this.registro.monto = this.registro.monto + this.registro.debito;
        }
    }

}
