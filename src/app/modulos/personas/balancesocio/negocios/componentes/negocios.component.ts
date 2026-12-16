import { Component, OnInit, AfterViewInit, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { NgForm } from '@angular/forms';
import { LovActividadEconomicaComponent } from '@cima/modulos/generales/lov/actividadeconomica/componentes/lov.actividadEconomica.component';
import { SelectItem } from 'primeng/api';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { Message } from '@cima/libreria/Message';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
    selector: 'app-negocios',
    templateUrl: 'negocios.html',
    imports: [SharedModule, LovPersonasComponent, LovActividadEconomicaComponent],
    styles: [
        `
           :host ::ng-deep .dropdown-multiline .p-select-option span {
                white-space: normal !important;
                word-break: break-word !important;
            }
        `
    ]
})
export class NegociosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild('lovActividadEconomica', { static: false })
    public lovActEconomica: LovActividadEconomicaComponent;

    ltipoactividadnegocio: SelectItem[] = [{ label: '...', value: null }];
    ltipolocal: SelectItem[] = [{ label: '...', value: null }];
    ltipoadminlocal: SelectItem[] = [{ label: '...', value: null }];
    lzonaconflicto: SelectItem[] = [{ label: '...', value: null }];
    ldirecciones: SelectItem[] = [{ label: '...', value: null }];
    lmecanismoventa: SelectItem[] = [{ label: '...', value: null }];
    lnivelcompetencia: SelectItem[] = [{ label: '...', value: null }];

    public msgserror: Message[];

    ldireccionTotal: any[] = [];
    tieneActividadEmpresa: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TperNegocio', 'TPERNEGOCIO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
        this.getCatalogoLocalNivelCompetencia();
        this.getCatalogoLocalMecanismoVenta();
    }

    /// Nivel de competencia en la zona
    getCatalogoLocalNivelCompetencia() {
        this.lnivelcompetencia = [];
        this.lnivelcompetencia.push({ label: '...', value: null });
        this.lnivelcompetencia.push({ label: "ALTO", value: "A" });
        this.lnivelcompetencia.push({ label: "MEDIO", value: "M" });
        this.lnivelcompetencia.push({ label: "BAJO", value: "B" });
    }

    /// Mecanismo de Venta.
    getCatalogoLocalMecanismoVenta() {
        this.lmecanismoventa = [];
        this.lmecanismoventa.push({ label: '...', value: null });
        this.lmecanismoventa.push({ label: "CRÉDITO", value: "C" });
        this.lmecanismoventa.push({ label: "CONTADO", value: "O" });
        this.lmecanismoventa.push({ label: "AMBOS", value: "A" });
    }

    crearNuevo() {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        super.crearNuevo();
        this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.registro.pk.cpersona = this.mcampos.cpersona;
        this.registro.mdatos.npersona = this.mcampos.npersona;
        this.registro.tiponegocioccatalogo = 91;
        this.registro.tipolocalccatalogo = 92;
        this.registro.tipoadminccatalogo = 93;
        this.registro.zonaconflictoccatalogo = 94;
    }

    actualizar() {
        this.registro.fapertura = this.fechaToInteger(this.registro.mdatos.fapertura);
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
        this.registro.mdatos.fapertura = this.integerToDate(registro.fapertura);
    }
    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombrenegocio', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenActEconomica', 'nombre', 'nactividad', 'i.pk = t.cactividad');
        consulta.addSubquery('TperPersonaDireccion', 'direccion', 'ndireccion', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania = t.pk.ccompania and i.pk.secuencia = t.secuenciadireccion');
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('FILTROS DE CONSULTA REQUERIDOS');
            return false;
        }
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();

        if (!this.validarNegocioPrincipal()) {
            return;
        }
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.guardarBalance = true;
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(10);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipoactividad = "E";
        this.lovPersonas.showDialog();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const tipoActividadNegocio = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk", null, null, { pk_ccatalogo: 91 });
        tipoActividadNegocio.cantidad = 20;
        this.addConsultaCatalogos("TIPOACTIVIDADNEGOCIO", tipoActividadNegocio, this.ltipoactividadnegocio, super.llenaListaCatalogo, "pk.cdetalle");

        const tipolocal = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk", null, null, { pk_ccatalogo: 92 });
        tipolocal.cantidad = 20;
        this.addConsultaCatalogos("TIPOLOCAL", tipolocal, this.ltipolocal, super.llenaListaCatalogo, "pk.cdetalle");

        const tipoadminlocal = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk", null, null, { pk_ccatalogo: 93 });
        tipoadminlocal.cantidad = 20;
        this.addConsultaCatalogos("TIPOADMINLOCAL", tipoadminlocal, this.ltipoadminlocal, super.llenaListaCatalogo, "pk.cdetalle");

        const zonaconflicto = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.pk", null, null, { pk_ccatalogo: 94 });
        zonaconflicto.cantidad = 20;
        this.addConsultaCatalogos("ZONACONFLICTO", zonaconflicto, this.lzonaconflicto, super.llenaListaCatalogo, "pk.cdetalle");

        this.ejecutarConsultaCatalogos();
    }

    consultarDirecciones(): any {
        this.encerarConsultaCatalogos();

        const direcciones = super.crearConsulta("TperPersonaDireccion", "Y", "t.pk.secuencia", null, null, { pk_cpersona: this.mcampos.cpersona, tipodireccioncdetalle: 2 });
        direcciones.addSubquery('TperTrabajo', 'cactividadempresa', 'cactividadempresa', 'i.pk.cpersona = t.pk.cpersona and i.pk.ccompania=t.pk.ccompania and i.csecuenciadireccion=t.pk.secuencia');
        direcciones.addSubqueryPorSentencia('select a.nombre from TperTrabajo i inner join TgenActEconomica a on a.pk = i.cactividadempresa where i.pk.cpersona = t.pk.cpersona and i.pk.ccompania=t.pk.ccompania and i.csecuenciadireccion=t.pk.secuencia', 'nactividadempresa');
        direcciones.cantidad = 20;
        this.addConsultaCatalogos("DIRECCIONES", direcciones, this.ldirecciones, null, null);


        this.ejecutarConsultaCatalogos();
    }

    onSelectDireccion(event) {
        var [item] = this.ldireccionTotal.filter(reg => reg.pk.secuencia === event.value);
        if (!this.estaVacio(item)) {
            this.registro.cactividad = item.mdatos.cactividadempresa;
            this.registro.mdatos.nactividad = item.mdatos.nactividadempresa;
            this.tieneActividadEmpresa = !this.estaVacio(this.registro.cactividad);
        } else {
            this.registro.cactividad = null;
            this.registro.mdatos.nactividad = null;
            this.tieneActividadEmpresa = false;
        }
    }

    postQueryCatalogos(resp) {
        if (!this.estaVacio(resp.DIRECCIONES)) {
            this.ldirecciones = [];
            this.ldireccionTotal = resp.DIRECCIONES;
            resp.DIRECCIONES.forEach(reg => {
                this.ldirecciones.push({ value: reg.pk.secuencia, label: reg.direccion });
            });
            this.ldirecciones.unshift({ label: '...', value: null });
        }

    }

    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mfiltros.pk_cpersona = reg.registro.cpersona;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.consultarDirecciones();
            this.consultar();
        }
    }

    /**Muestra lov de actividad nivel seis */
    public mostrarLovActividad() {
        this.limpiarMensajes();
        this.lovActEconomica.consultar();
        this.lovActEconomica.showDialog();
    }


    /**Retorno de lov de actividad persona. */
    public fijarLovActividadPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cactividad = reg.registro.pk;
            this.registro.mdatos.nactividad = reg.registro.nombre;
        }
    }

    validarNegocioPrincipal(): boolean {
        this.msgserror = [];
        let cantidad = 0;
        if (!this.existe(this.registro) && this.registro.negocioprincipal) {
            cantidad++;
        }

        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const reg: any = this.lregistros[i];
                if (reg !== undefined && reg.negocioprincipal) {
                    cantidad++;
                }
            }
        }
        if (cantidad === 0) {
            if (this.mostrarDialogoGenerico) {
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE UN NEGOCIO PRINCIPAL' }];
            }
            else {
                this.mostrarMensajeError("INGRESE UN NEGOCIO PRINCIPAL");
            }
            return false;
        }
        if (cantidad > 1) {
            if (this.mostrarDialogoGenerico) {
                this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'UNICAMENTE SE PERMITE UN NEGOCIO PRINCIPAL' }];


            }
            else {
                this.mostrarMensajeError("UNICAMENTE SE PERMITE UN NEGOCIO PRINCIPAL");
            }
            return false;
        }

        return true;
    }

    validarTipoLocal() {
        const opcion = this.ltipolocal.find(op => op.value === this.registro.tipolocalcdetalle)
        if (opcion.value !== "ARR") {
            this.registro.nombrearrendador = null;
            this.registro.telefonoarrendador = null;
        }
    }

}
