import { Component, OnInit, AfterViewInit, ViewChild, TRANSLATIONS, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TipoProductoComponent } from '../../../../../../generales/tipoproducto/componentes/tipoProducto.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';

@Component({
    selector: 'app-solicitud',
    template: '<app-lov-usuarios #gestor (eventoCliente)=fijarLovGestor($event)></app-lov-usuarios><app-lov-usuarios #ejecutivo (eventoCliente)=fijarLovEjecutivo($event)></app-lov-usuarios>',
    standalone: true,
    imports: [LovUsuariosComponent],
})
export class SolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('gestor', { static: false })
    private lovUsuarioGestor: LovUsuariosComponent;

    @ViewChild('ejecutivo', { static: false })
    private lovUsuarioEjecutivo: LovUsuariosComponent;

    public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
    public lfrecuenciainteres: SelectItem[] = [{ label: '...', value: null }];
    public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];

    public lorigenfondos: SelectItem[] = [{ label: '...', value: null }];
    public ldestinofondos: SelectItem[] = [{ label: '...', value: null }];
    public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

    public lproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
    public ltipoproductototal: any = [];
    public lfrecuenciasproducto = [];
    public lcargosproducto = [];

    public lclasegarantia: SelectItem[] = [{ label: '...', value: null }];
    public lclasegarantiaTotal: any[] = [];
    public lmotivonegacion: SelectItem[] = [{ label: '...', value: null }];

    public esprodctocfn = false;
    public pagoVencimiento = false;
    public diaPago = true;
    public cuotaRequerido = null;

    public minDateValue = null;
    public maxDateValue = null;
    consultarPersonaNatural: boolean = true;

    public ahorroprogramadominimo = 0;
    public ahorroprogramadoobligatorio = false;
    public exentodegarantia = false;
    public maximonumcuotas = 999;
    public maximonumcuotasgracia = 0;
    public tipopersona = 'N';
    public tipoProducto: any;
    public estadoCivil: any;
    public separacionBienes: any;

    //Variables para guardar el monto original y el numero de cuotas
    montoOrginalAux: any;
    numeroCuotasAux: any;
    capoderado: any;
    napoderado: any;

    @Output() tablaAmortizacion = new EventEmitter<any[]>();

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarSolicitud', 'TCARSOLICITUD', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.mcampos.camposfecha.finiciopagos = null;
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.pk = null;
        this.registro.cmodulo = 7;
        this.registro.cmoneda = 'USD';
        this.registro.clasegarantiaccatalogo = 9380;
        this.registro.firmaconcodeudor = false;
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

    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', 't.pk', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TcarProducto', 'cargostablaobligatorio', 'cargostablaobligatorio', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TcarPersonaExentaGarantia', 'pk', 'cpersonaexento', 'i.pk = t.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'pk.cpersona', 'cpersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'ngestor', 'i.pk.cpersona = t.cpersonagestor and i.pk.ccompania = t.ccompania ');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuarioejecutivo and i.pk.ccompania = t.ccompania)');
        consulta.addSubquery('TcarProducto', 'esvehiculo', 'nesvehiculo', 'i.pk.cmodulo=t.cmodulo and i.pk.cproducto=t.cproducto and i.pk.ctipoproducto=t.ctipoproducto');
        consulta.addSubquery('TgenFrecuencia', 'dias', 'ndias', 'i.pk = t.cfrecuecia');
        //consulta.addSubquery('TperVinculacionFamiliar', 'pk.cpersonavinculada', 'capoderado', 'i.pk.cpersona = t.cpersona and i.ctipovinculacion=27');
        //consulta.addSubquery('TperPersonaDetalle', 'nombre', 'napoderado', 'i.pk.cpersona = (select v.pk.cpersonavinculada from TperVinculacionFamiliar v where v.pk.cpersona = t.cpersona and v.ctipovinculacion=27)');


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
        this.ahorroprogramadoobligatorio = this.registro.mdatos.cargostablaobligatorio;
        if (!this.estaVacio(this.registro.mdatos.cpersonaexento)) {
            this.exentodegarantia = true;
        }
        if (resp.TCARSOLICITUD !== undefined && resp.TCARSOLICITUD !== null) {
            this.tipopersona = resp.TCARSOLICITUD.mdatos.tipodepersona;
            this.montoOrginalAux = resp?.TCARSOLICITUD?.montooriginal;
            this.numeroCuotasAux = resp?.TCARSOLICITUD?.numerocuotas;
            this.capoderado = resp?.TCARSOLICITUD.mdatos.capoderado;
            this.napoderado = resp?.TCARSOLICITUD.mdatos.napoderado;
        }

        if (this.registro && this.estaVacio(this.registro.clasegarantiaccatalogo)) {
            this.registro.clasegarantiaccatalogo = 9380;
        }
        if (this.mfiltros.pk !== 0) {
            this.fijarListaTipoProducto(this.registro.cproducto);
        }
        if (this.registro.cproducto === 1 && this.registro.ctipoproducto === 12) {
            this.esprodctocfn = true;
        }
        if (this.consultarPersonaNatural) {
            this.tipoProducto = resp.TCARSOLICITUD.ctipoproducto;
            this.consutarPersonaNatural();
        } else {
            this.consultarPersonaNatural = true;
            if (resp.cod === 'OK') {

                if (this.estaVacio(this.registro.clasegarantiacdetalle)) {
                    this.cambiarFirmaCondeudor();
                }

            }

        }

        if (!this.estaVacio(this.registro.fvencimientoseguimiento)) {
            this.registro.mdatos.fvencimientoseguimiento = this.integerToFormatoFechaISO(this.registro.fvencimientoseguimiento);
        }
    }
    // Fin CONSULTA *********************

    cambiarFirmaCondeudor() {
        let filteredList = this.lclasegarantiaTotal.filter(o => {
            if (this.registro.firmaconcodeudor) {
                return o.clegal === 'CODEUDOR';
            } else {
                return o.clegal === 'NOCODEUDOR';
            }
        }).map(o => {
            return { label: o.nombre, value: o.pk.cdetalle };
        });
        //Añadimos la lista de 'TODOS' a los elementos ya filtrados
        filteredList = [
            ...filteredList,
            ...this.lclasegarantiaTotal.filter(o => o.clegal === 'TODOS')
                .map(o => { return { label: o.nombre, value: o.pk.cdetalle }; })
        ];
        // Añadimos el elemento '...' al principio de la lista
        this.lclasegarantia = [
            { label: '...', value: null },
            ...filteredList
        ];
    }

    consutarPersonaNatural() {
        this.encerarConsulta();
        const consultaPerNatural = super.crearConsulta('TperNatural', 'Y', null, { pk_cpersona: this.registro.cpersona }, {});
        this.addConsultaPorAlias("TPERNATURAL", consultaPerNatural);
        this.consultarPersonaNatural = false;
        super.consultar();
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

    }

    validaGrabar() {
        return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[DATOS GENERAL]');
    }

    validarCondiciones(): boolean {
        if (!this.estaVacio(this.ahorroprogramadoobligatorio) && this.ahorroprogramadoobligatorio) {
            if (this.estaVacio(this.registro.montocuentaacumulacion) && this.ahorroprogramadominimo > 0) {
                super.mostrarMensajeError("MONTO AHORRO PROGRAMADO REQUERIDO");
                return false;
            }
            if (this.registro.montocuentaacumulacion < this.ahorroprogramadominimo) {
                super.mostrarMensajeError("MONTO AHORRO PROGRAMADO NO PUEDE SER MENOR A: " + this.ahorroprogramadominimo);
                return false;
            }
        }
        if (!this.estaVacio(this.registro.montocuentaacumulacion) && this.registro.montocuentaacumulacion > 0 && this.registro.montocuentaacumulacion < this.ahorroprogramadominimo) {
            super.mostrarMensajeError("MONTO AHORRO PROGRAMADO NO PUEDE SER MENOR A: " + this.ahorroprogramadominimo);
            return false;
        }
        if (!this.estaVacio(this.maximonumcuotas) && !this.estaVacio(this.registro.numerocuotas) && Number(this.registro.numerocuotas) > this.maximonumcuotas) {
            super.mostrarMensajeError("NUMERO DE CUOTAS NO PUEDE SER MAYOR A: " + this.maximonumcuotas);
            return false;
        }
        if (!this.estaVacio(this.maximonumcuotasgracia) && !this.estaVacio(this.registro.cuotasgracia) && Number(this.registro.cuotasgracia) > this.maximonumcuotasgracia) {
            super.mostrarMensajeError("NUMERO DE CUOTAS DE GRACIA NO PUEDE SER MAYOR A: " + this.maximonumcuotasgracia);
            return false;
        }
        if (!this.estaVacio(this.registro.numerocuotas) && !this.estaVacio(this.registro.cuotasgracia) && Number(this.registro.cuotasgracia) >= Number(this.registro.numerocuotas)) {
            super.mostrarMensajeError("NUMERO DE CUOTAS TIENE QUE SER MAYOR AL NUMERO DE COTAS DE GRACIA");
            return false;
        }

        /* VALIDACION SI EL PRODUCTO ES VEHICULO */
        if (!this.estaVacio(this.registro.mdatos.nesvehiculo) && this.registro.mdatos.nesvehiculo) {
            if (!this.estaVacio(this.registro.plazosegurovehiculo) && !this.estaVacio(this.registro.mdatos.ndias)) {
                let aniosCuota = this.calculoFrecuencia(this.registro.mdatos.ndias, this.registro.numerocuotas);
                if (this.registro.plazosegurovehiculo > aniosCuota) {
                    super.mostrarMensajeError("PLAZO DEL SEGURO NO PUEDE SER MAYOR AL PLAZO DEL PRÉSTAMOO");
                    return false;
                }
            }
        }
        return true;
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public calculoFrecuencia(ndias: number, ncuotas: number): number {
        let baseCalculo = (360 / ndias);
        return Math.ceil(ncuotas / baseCalculo);
    }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
        if (!this.estaVacio(resp.TABLA)) {
            this.registro.tasa = resp.tasa;
            this.registro.plazo = resp.plazo;
            this.montoOrginalAux = this.registro.montooriginal;
            this.numeroCuotasAux = this.registro.numerocuotas;
            this.tablaAmortizacion.emit(resp.TABLA);
        } else {
            this.registro.montooriginal = this.montoOrginalAux;
            this.registro.numerocuotas = this.numeroCuotasAux;
        }
    }

    public actualizaFrecuencia() {
        if (!this.estaVacio(this.registro.cfrecuecia) && this.registro.cfrecuecia === 0) {
            this.pagoVencimiento = true;
        } else {
            this.pagoVencimiento = false;
        }
        this.registro.numerocuotas = null;
        this.mcampos.plazo = null;
        this.registro.mdatos.finiciopagos = null;

        this.actualizaFechaInicioFinFrecuencia(this.registro.cfrecuecia);
        this.calculaAhorroProgramadoMinimo();
    }

    public actualizaFechaInicioFinFrecuencia(cfrecuecia: number) {
        if (!this.estaVacio(this.registro.cfrecueciainicial)) {
            cfrecuecia = this.registro.cfrecueciainicial;
        }

        if (this.estaVacio(cfrecuecia)) {
            this.mostrarMensajeError('FRECUENCIA REQUERIDA');
            return;
        }

        let regFrecuencia: any = this.obtenerRegistroFrecuencia(cfrecuecia);
        let fInicio = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
        let fFin = this.integerToDate(Number(this.appService.dtoServicios.mradicacion.fcontable));
        fInicio.setDate(fInicio.getDate() + regFrecuencia.diasmin - 1);
        fFin.setDate(fFin.getDate() + regFrecuencia.diasmax - 1);

        this.minDateValue = fInicio;
        this.maxDateValue = fFin;

        this.maximonumcuotas = regFrecuencia.maximonumcuotas;
        this.maximonumcuotasgracia = regFrecuencia.maxcuotasgracia;

        //DEBIDO A QUE EL CAMPO cfrecuecia ESTA LLENO Y LOS CATALOGOS SE RENDERIZAN AL FINAL NO PUEDE PRESENTAR LA INFO,
        // POR ENDE SE SETELE EL CAMPO AL FINAL DESPUESDE QUE LLEGO EL REGISTRO
        this.registro.cfrecuecia = cfrecuecia;
    }

    private obtenerRegistroFrecuencia(cfrecuecia) {
        for (const item of this.lfrecuenciasproducto) {
            if (item.pk.cfrecuecia === cfrecuecia) {
                return item;
            }
        }
        return null;
    }

    public actualizaFiniciopagos() {
        this.diaPago = true;
        if (!this.estaVacio(this.registro.mdatos.finiciopagos)) {
            this.registro.diapago = null;
            this.diaPago = false;
        }
    }

    public ingresaPlazo() {
        if (!this.estaVacio(this.mcampos.plazo)) {
            this.registro.numerocuotas = 1;
        }
    }

    public ingresaCuotas() {
        if (!this.estaVacio(this.registro.numerocuotas)) {
            this.mcampos.plazo = null;
        }
    }

    public numCuotaRequerido() {
        if (this.estaVacio(this.registro.valorcuota) || this.registro.valorcuota <= 0) {
            this.cuotaRequerido = true;
        }
        this.cuotaRequerido = false;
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
        this.registro.periodicidadcapital = null;
        this.registro.mesnogeneracuota = null;
        this.registro.montooriginal = null;
    }

    public mostrar(event: any): any {
        if (this.estaVacio(this.registro.ctipoproducto)) {
            return;
        }
        this.consultarDatosPrestamo();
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
        this.consultarDatosPrestamo();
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
                    if (this.tipopersona == "N" && reg.personanatural == true) {
                        this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
                    }
                    if (this.tipopersona != "N" && reg.personajuridica == true) {
                        this.ltipoproducto.push({ label: reg.nombre, value: reg.pk.ctipoproducto });
                    }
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

    public consultarDatosPrestamo() {
        const tipoProductoComponent = new TipoProductoComponent(this.router, this.appService);
        tipoProductoComponent.mfiltros.pk_cmodulo = 7;
        tipoProductoComponent.mfiltros.pk_cproducto = this.registro.cproducto;
        tipoProductoComponent.mfiltros.pk_ctipoproducto = this.registro.ctipoproducto;
        tipoProductoComponent.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOCARTERA';
        tipoProductoComponent.rqConsulta.cmoneda = 'USD';
        const contipoProducto = tipoProductoComponent.crearDtoConsulta();

        this.appService.dtoServicios.ejecutarConsultaRest(tipoProductoComponent.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.manejaRespuestaDatosProductoCartera(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**Manejo respuesta de ejecucion de login. */
    private manejaRespuestaDatosProductoCartera(resp: any) {
        const msgs = [];
        if (resp.cod === 'OK' && resp.TIPOPRODUCTO !== undefined) {
            const tp = resp.TIPOPRODUCTO[0];
            this.registro.cfrecuecia = tp.mdatos.cfrecuencia;
            this.registro.ctabla = tp.mdatos.ctabla;
            this.registro.cbasecalculo = tp.mdatos.cbasecalculo;
            this.registro.tasa = tp.mdatos.tasa;
            this.registro.periodicidadcapital = tp.mdatos.periodicidadcapital;
            this.registro.mesnogeneracuota = tp.mdatos.mesnogeneracuota;
            this.registro.mdatos.ctipoproducto = tp.mdatos.ctipoproducto;
            this.ahorroprogramadoobligatorio = tp.mdatos.cargotablaobligatorio;
            if (this.estaVacio(this.ahorroprogramadoobligatorio)) {
                this.ahorroprogramadoobligatorio = false;
            }
        }
    }

    mostrarLovGestor(): void {
        this.lovUsuarioGestor.showDialog();
    }

    public fijarLovGestor(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonagestor = reg.registro.mdatos.cpersona;
            this.registro.mdatos.ngestor = reg.registro.mdatos.npersona;
        }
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

    calculaAhorroProgramadoMinimo() {
        this.ahorroprogramadominimo = 0;
        const monto = this.registro.montooriginal;
        this.lcargosproducto.forEach(reg => {
            if (reg.montodesde <= monto && reg.montohasta >= monto) {
                this.ahorroprogramadominimo = reg.valor;
                if (reg.esvaloranual && this.registro.cfrecuecia !== 0) {
                    this.ahorroprogramadominimo = this.ahorroprogramadominimo / 12;
                    this.ahorroprogramadominimo = parseFloat(this.ahorroprogramadominimo.toFixed(2));
                }
            }
            if (this.estaVacio(this.registro.montocuentaacumulacion)) {
                this.registro.montocuentaacumulacion = this.ahorroprogramadominimo;
            }

        });
    }


    consultaProducto(): any {
        this.mfiltros.pk_cmodulo = 7;
        this.rqConsulta.cmoneda = this.registro.cmoneda;
        if (this.tipopersona === 'N') {
            this.mfiltros.personanatural = true;
        }
        if (this.tipopersona !== 'N') {
            this.mfiltros.personajuridica = true;
        }
        let filtros = this.clone(this.mfiltros);
        delete filtros.cpersona;
        this.rqConsulta.CODIGOCONSULTA = 'TIPOPRODUCTOCARTERA';
        const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', filtros, {});
        consultaTipoProd.cantidad = 500;
        this.addConsultaPorAlias('TIPOPRODUCTOCAR', consultaTipoProd);

        this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.manejaRespuestaDatosProducto(resp);
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    /**Manejo respuesta de ejecucion de login. */
    private manejaRespuestaDatosProducto(resp: any) {
        if (resp.cod === 'OK') {
            this.registro.cproducto = null;
            this.limpiar();
            this.ltipoproductototal = resp.TIPOPRODUCTOCAR;
        }
    }


    cambiarfvencimientoseg(event: any) {
        if (!event.checked) {
            this.registro.fvencimientoseguimiento = null;
        }
    }


    actualizarfvencimientoseg() {
        if (this.registro.requiereseguimiento) {
            let fvenseg = this.registro.mdatos.fvencimientoseguimiento;

            if (!(fvenseg instanceof Date)) {
                fvenseg = new Date(fvenseg);
            }

            this.registro.fvencimientoseguimiento = this.fechaToInteger(fvenseg);
        }
    }

}
