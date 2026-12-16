import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";
import { LovSolicitudesComponent } from "../../../lov/solicitudes/componentes/lov.solicitudes.component";
import { DatosGeneralesComponent } from "../submodulos/datosgenerales/componentes/_datosGenerales.component";
import { SolicitudComponent } from "../submodulos/datosgenerales/componentes/_solicitud.component";
import { DatosComponent } from "../submodulos/datosgenerales/componentes/_datos.component";
import { TablaAmortizacionComponent } from "../submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component";
import { PersonasRelacionComponent } from "../submodulos/personasrelacion/componentes/_personasRelacion.component";
import { SegurosComponent } from "../submodulos/seguros/componentes/_seguros.component";
import { CuentasDebitoComponent } from "../submodulos/cuentasdebito/componentes/_cuentasDebito.component";
import { GastosLiquidacionComponent } from "../submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component";
import { GarantiasRelacionComponent } from "../submodulos/garantiasrelacion/componentes/_garantiasRelacion.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { SharedModule } from '@cima/util/shared/shared.module';
import { v4 as uuidv4 } from 'uuid';
import { Message } from "@cima/libreria/Message";

@Component({
    selector: "app-solicitud-ingreso",
    templateUrl: "solicitudIngreso.html",
    standalone: true,
    imports: [SharedModule, LovSolicitudesComponent,
        DatosGeneralesComponent, SolicitudComponent, DatosComponent, LovPersonasComponent, TablaAmortizacionComponent, PersonasRelacionComponent,
        SegurosComponent, CuentasDebitoComponent, GastosLiquidacionComponent, GarantiasRelacionComponent],
})
export class SolicitudIngresoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovSolicitudesComponent, { static: false })
    private lovSolicitudes: LovSolicitudesComponent;

    @ViewChild(DatosGeneralesComponent, { static: false })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: false })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DatosComponent, { static: false })
    datosComponent: DatosComponent;

    @ViewChild(CuentasDebitoComponent, { static: false })
    cuentasDebitoComponent: CuentasDebitoComponent;

    @ViewChild(TablaAmortizacionComponent, { static: false })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(GastosLiquidacionComponent, { static: false })
    gastosLiquidacionComponent: GastosLiquidacionComponent;

    @ViewChild(PersonasRelacionComponent, { static: false })
    personasRelacionComponent: PersonasRelacionComponent;

    @ViewChild(SegurosComponent, { static: false })
    segurosComponent: SegurosComponent;

    @ViewChild(GarantiasRelacionComponent, { static: false })
    garantias: GarantiasRelacionComponent;

    private csolicitud = 0;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "ABSTRACT", "CREASOLICITUDINGRESO", false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    selectRegistro(registro: any) {
        // No existe para el padre
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

        const conSol = this.solicitudComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.solicitudComponent.alias, conSol);

        const conDatos = this.datosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.datosComponent.alias, conDatos);

        const conDebitos = this.cuentasDebitoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.cuentasDebitoComponent.alias, conDebitos);

        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conPerRelacion = this.personasRelacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personasRelacionComponent.alias, conPerRelacion);

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conSeguro = this.segurosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.segurosComponent.alias, conSeguro);

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        const conGastos = this.gastosLiquidacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.gastosLiquidacionComponent.alias, conGastos);

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        const conGarantias = this.garantias.crearDtoConsulta();
        this.addConsultaPorAlias(this.garantias.alias, conGarantias);
    }

    private fijarFiltrosConsulta() {
        this.solicitudComponent.mfiltros.pk = this.csolicitud;
        this.solicitudComponent.mfiltros.cpersona = this.registro.cpersona;
        this.solicitudComponent.fijarFiltrosConsulta();

        this.datosComponent.mfiltros.pk = this.csolicitud;
        this.datosComponent.fijarFiltrosConsulta();

        this.cuentasDebitoComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.cuentasDebitoComponent.fijarFiltrosConsulta();

        this.personasRelacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.personasRelacionComponent.fijarFiltrosConsulta();

        this.segurosComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.segurosComponent.fijarFiltrosConsulta();

        this.gastosLiquidacionComponent.mfiltros.pk_csolicitud = this.csolicitud;
        this.gastosLiquidacionComponent.fijarFiltrosConsulta();

        this.garantias.mfiltros.pk_csolicitud = this.csolicitud;
        this.garantias.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return (
            this.solicitudComponent.validaFiltrosRequeridos() &&
            this.datosComponent.validaFiltrosRequeridos() &&
            this.cuentasDebitoComponent.validaFiltrosRequeridos() &&
            this.personasRelacionComponent.validaFiltrosRequeridos() &&
            this.segurosComponent.validaFiltrosRequeridos() &&
            this.gastosLiquidacionComponent.validaFiltrosRequeridos() &&
            this.garantias.validaFiltrosRequeridos()
        );
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.datosComponent.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.segurosComponent.postQuery(resp);
        this.gastosLiquidacionComponent.postQuery(resp);
        this.garantias.postQuery(resp);

        if (this.csolicitud !== 0) {
            this.editable = false;
        }

        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
        this.datosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.cuentasDebitoComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.segurosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.gastosLiquidacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.garantias.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (this.tran === "120" && this.mcampos.csolicitud === undefined) {
            super.mostrarMensajeError("INGRESE SOLICITUD A APROBAR");
            return;
        }
        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }
        if (this.datosComponent.registro.cfrecuecia === 0) {
            this.rqMantenimiento.plazo = this.datosComponent.mcampos.plazo;
        }

        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.datosComponent.alias, this.datosComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.cuentasDebitoComponent.alias, this.cuentasDebitoComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.segurosComponent.alias, this.segurosComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.garantias.alias, this.garantias.getMantenimiento(6));
        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return (
            this.solicitudComponent.validaGrabar() &&
            this.datosComponent.validaGrabar() &&
            this.cuentasDebitoComponent.validaGrabar() &&
            this.personasRelacionComponent.validaGrabar() &&
            this.segurosComponent.validaGrabar() &&
            this.garantias.validaGrabar()
        );
    }

    public postCommit(resp: any) {
        if (resp.cod == "OK") {
            this.mcampos.csolicitud = resp.csolicitud;
            this.csolicitud = resp.csolicitud;
        }

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.datosComponent.postCommit(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        this.cuentasDebitoComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasDebitoComponent.alias));
        this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
        this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
        this.garantias.postCommit(resp, this.getDtoMantenimiento(this.garantias.alias));
    }

    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            try {
                this.solicitudComponent.mfiltros = {};
                var fechaNacimientoValida = false;
                if (reg.registro.tipoidentificacion === "C") {
                    if (reg.registro.fnacimiento == null) {
                        const msgs: Message[] = [];
                        msgs.push({
                            id: uuidv4(),
                            severity: "error",
                            summary:
                                "Registre la Fecha de nacimiento del socio."
                        });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                    }
                    var hoy = new Date();
                    var cumpleanos = new Date(reg.registro.fnacimiento);
                    var edad = hoy.getFullYear() - cumpleanos.getFullYear();
                    var m = hoy.getMonth() - cumpleanos.getMonth();
                    if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
                        edad--;
                    }
                    if (edad < 18) {
                        const msgs: Message[] = [];
                        msgs.push({
                            id: uuidv4(),
                            severity: "error",
                            summary: "SOCIO MENOR DE EDAD, NO PUEDE ACCEDER A CRÉDITOS."
                        });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                    } else {
                        fechaNacimientoValida = true;
                    }
                } else {
                    fechaNacimientoValida = true;
                }
                if (fechaNacimientoValida) {
                    this.mcampos.cpersona = reg.registro.cpersona;
                    this.solicitudComponent.registro.cpersona = reg.registro.cpersona;
                    this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;
                    this.solicitudComponent.registro.mdatos.identificacion = reg.registro.identificacion;
                    this.datosComponent.mcampos.cpersona = reg.registro.cpersona;
                    this.cuentasDebitoComponent.mcampos.cpersona = reg.registro.cpersona;
                    this.personasRelacionComponent.mcampos.cpersona = reg.registro.cpersona;
                    this.segurosComponent.mcampos.cpersona = reg.registro.cpersona;
                    this.garantias.mcampos.cpersona = reg.registro.cpersona;
                    this.mcampos.nombre = reg.registro.nombre;
                    this.csolicitud = 0;
                    this.mcampos.csolicitud = null;
                }
                this.solicitudComponent.tipopersona = reg.registro.tp;
                this.solicitudComponent.consultaProducto();
            } catch (error) {
                const msgs: Message[] = [];
                msgs.push({
                    id: uuidv4(),
                    severity: "error",
                    summary: "Problemas al obtener la edad del socio."
                });
                this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
            }
        }
    }

    /**Muestra lov de Solicitudes */
    mostrarLovSolicitud(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovSolicitudes.mfiltros.cestatussolicitud = "ING";
        if (this.tran === "100") {
            // completar estatus solicitud por transaccion.
        }
        this.lovSolicitudes.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovSolicitudes.consultar();
        this.lovSolicitudes.showDialog();
    }

    /**Retorno de lov de solicitudes. */
    fijarLovSolicitudSelec(reg: any): void {
        this.limpiarMensajes();
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.csolicitud = reg.registro.csolicitud;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaProd = super.crearConsulta("TgenProducto", "Y", "t.nombre", { pk_cmodulo: 7 }, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos("PRODUCTO", consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, "pk.cproducto");

        const consultaTipoProd = super.crearConsulta("TcarProducto", "Y", "t.nombre", { pk_cmodulo: 7 }, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos("TIPOPRODUCTO", consultaTipoProd, this.solicitudComponent.ltipoproducto, this.llenarTipoProducto, "", this.componentehijo);

        const consultaFrec = super.crearConsulta("TgenFrecuencia", "Y", "t.nombre", {}, {});
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos("FRECUENCIAS", consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, "pk");

        const consultaTipoTamortizacion = super.crearConsulta("TcarTipoTablaAmortizacion", "Y", "t.nombre", {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos("TIPOTABLAAMORTIZACION", consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, "pk");

        const consultaBaseCalculo = super.crearConsulta("TgenBaseCalculo", "Y", "t.nombre", {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos("BASECALCULO", consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, "pk");

        const consultaClaseCred = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 207 }, {});
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos("CLASECREDITO", consultaClaseCred, this.datosComponent.lclasecredito, super.llenaListaCatalogo, "pk.cdetalle");

        const consultaDestino = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", { pk_ccatalogo: 9366 }, {});
        consultaDestino.cantidad = 50;
        this.addConsultaCatalogos("DESTINOFIN", consultaDestino, this.datosComponent.ldestinofinanciero, super.llenaListaCatalogo, "pk.cdetalle");

        const consultaClaseGar = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9380 });
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos("CLASEGARANTIA", consultaClaseGar, this.solicitudComponent.lclasegarantia, super.llenaListaCatalogo, "pk.cdetalle");

        if (this.autoconsulta) {
            this.addCatalogoPostQuery(this.consultar);
        }

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    postQueryCatalogos(resp) {
        this.garantias.ltipobientotal = resp.TIPOBIEN;
    }
}
