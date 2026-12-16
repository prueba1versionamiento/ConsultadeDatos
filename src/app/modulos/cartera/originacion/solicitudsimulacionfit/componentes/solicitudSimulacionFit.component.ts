import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";
import { DatosGeneralesComponent } from "../submodulos/datosgenerales/componentes/_datosGenerales.component";
import { SolicitudComponent } from "../submodulos/datosgenerales/componentes/_solicitud.component";
import { TablaAmortizacionComponent } from "../../solicitudingreso/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component";
import { ConfirmationService, SelectItem } from "primeng/api";
import { LovSolicitudFitComponent } from "@cima/modulos/cartera/lov/operacionfit/componentes/lov.solicitudFit.component";
import { environment } from "src/environments/environment";
import { ValidacionListasNegrasComponent } from "@cima/util/shared/componentes/validacionListasNegras.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { JasperModule } from "@cima/util/componentes/jasper/jasper.module";
import { Message } from "@cima/libreria/Message";
import { v4 as uuidv4 } from 'uuid';


@Component({
    selector: "app-solicitud-simulacion-fit",
    templateUrl: "solicitudSimulacionFit.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, TablaAmortizacionComponent, JasperModule, LovSolicitudFitComponent, DatosGeneralesComponent, SolicitudComponent],
})
export class SolicitudSimulacionFitComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovSolicitudFitComponent, { static: false })
    private lovSolicitudFit: LovSolicitudFitComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(TablaAmortizacionComponent, { static: true })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    @ViewChild("tblapagos", { static: false })
    public jasper: JasperComponent;

    private csolicitud = 0;

    public iniciosolicitud = false;

    public lsucursales: SelectItem[] = [{ label: "...", value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: "...", value: null }];

    public montoarreglopagos = 0;

    public esarreglopago = false;

    public listasnegras: any = [];

    public listasvinculados: any = [];

    public mostrarDialogoVinculaciones = false;

    constructor(
        router: Router,
        appService: AppService,
        private confirmationService: ConfirmationService
    ) {
        super(router, appService, "ABSTRACT", "CREASOLICITUDINGRESO", false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.iniciosolicitud = true;
        this.solicitudComponent.componenteprincipal = this.componentehijo;
    }

    ngAfterViewInit() { }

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
        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (
            this.esarreglopago &&
            this.estaVacio(this.mcampos.ctipoarreglopagos)
        ) {
            this.mostrarMensajeError("TIPO DE ARREGLO DE PAGOS REQUERIDO");
            return;
        }
        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }

        // this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        // this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
        this.rqMantenimiento.essimulacion = false;
        this.rqMantenimiento.generarreporte = false;
        if (this.estaVacio(this.mcampos.csucursal)) {
            this.solicitudComponent.registro.csucursal = null;
            this.solicitudComponent.registro.cagencia = null;
        } else {
            this.solicitudComponent.registro.csucursal = this.mcampos.csucursal;
            this.solicitudComponent.registro.cagencia = this.mcampos.cagencia;
        }
        if (this.esarreglopago) {
            this.solicitudComponent.registro.ctipoarreglopago =
                this.mcampos.ctipoarreglopagos;
            this.rqMantenimiento.loperacionarreglopagos = this.lregistros;
            if (
                this.solicitudComponent.registro.montooriginal <
                this.montoarreglopagos
            ) {
                super.mostrarMensajeError(
                    "EL MONTO DE LA SOLICITUD NO PUEDE SER MENOR AL CAPITAL PENDIENTE DE PAGO DE LAS OPERACION A REALIZAR EL ARREGLO DE PAGOS"
                );
                return;
            }
        }

        if (
            !this.estaVacio(this.solicitudComponent.registro.valorcuota) &&
            Number(this.solicitudComponent.registro.valorcuota) > 0
        ) {
            this.solicitudComponent.registro.cuotafija = 1;
        } else {
            this.solicitudComponent.registro.cuotafija = 0;
        }

        this.solicitudComponent.formvalidado = true;
        this.solicitudComponent.selectRegistro(
            this.solicitudComponent.registro
        );
        this.solicitudComponent.actualizar();

        this.rqMantenimiento.csolicitudfit = this.mcampos.csolicitudfit;
        // this.solicitudComponent.crearDtoMantenimiento(1);
        super.addMantenimientoPorAlias(
            this.solicitudComponent.alias,
            this.solicitudComponent.getMantenimiento(1)
        );
        super.grabar({ multiplecommit: false });
    }

    grabarSimulacion(): void {
        this.rqMantenimiento.generarreporte = false;
        this.ejecutaSimulacion();
    }

    descargarReporteTablaPagos(): void {
        this.llenaReporteParametros();
        this.rqMantenimiento.generarreporte = true;
        this.ejecutaSimulacion();
    }

    ejecutaSimulacion(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 104;
        this.rqMantenimiento.essimulacion = true;
        this.rqMantenimiento.plazo = this.solicitudComponent.mcampos.plazo;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;

        if (this.esarreglopago) {
            this.solicitudComponent.registro.ctipoarreglopago =
                this.mcampos.ctipoarreglopagos;
            this.rqMantenimiento.loperacionarreglopagos = this.lregistros;
            if (
                this.solicitudComponent.registro.montooriginal <
                this.montoarreglopagos
            ) {
                super.mostrarMensajeError(
                    "EL MONTO DE LA SOLICITUD NO PUEDE SER MENOR AL CAPITAL PENDIENTE DE PAGO DE LAS OPERACION A REALIZAR EL ARREGLO DE PAGOS"
                );
                return;
            }
        }

        if (
            !this.estaVacio(this.solicitudComponent.registro.valorcuota) &&
            Number(this.solicitudComponent.registro.valorcuota) > 0
        ) {
            this.solicitudComponent.registro.cuotafija = 1;
        } else {
            this.solicitudComponent.registro.cuotafija = 0;
        }

        this.solicitudComponent.formvalidado = true;
        this.solicitudComponent.selectRegistro(
            this.solicitudComponent.registro
        );
        this.solicitudComponent.actualizar();

        super.addMantenimientoPorAlias(
            this.solicitudComponent.alias,
            this.solicitudComponent.getMantenimiento(1)
        );
        super.grabar();
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);
        super.grabar();
    }

    registrarVerificacionListasVinculados(): void {
        let existeSeleccionado = false;
        let itemSeleccionado = null;
        for (const item of this.listasvinculados) {
            if (item.seleccionado) {
                existeSeleccionado = true;
                itemSeleccionado = item;
                break;
            }
        }

        if (!existeSeleccionado) {
            this.mostrarMensajeError("DEBE ELEGIR UNA VINCULACION FAMILIAR");
            return;
        }

        this.mostrarDialogoVinculaciones = false;
        this.lmantenimiento = [];
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 15;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.rqMantenimiento.itemseleccionado = itemSeleccionado;

        super.grabar();
    }

    llenaReporteParametros(): void {
        this.jasper.nombreReporteJasper = "7/sim_tablaamortizacion.jasper";
        this.jasper.nombreArchivo = "TABLA_PAGOS_SIM";

        // Agregar parametros
        this.jasper.parametros.nsucursalsimulacion =
            this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasper.parametros.nagenciasimulacion =
            this.appService.dtoServicios.mradicacion.nagencia;
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.fijaragenciaSucursal();
        }
        this.jasper.parametros.moneda =
            this.solicitudComponent.registro.mdatos.nmoneda;
        this.jasper.parametros.cuotas =
            this.solicitudComponent.registro.numerocuotas;
        this.jasper.parametros.monto = Number(
            this.solicitudComponent.registro.montooriginal.toFixed(2)
        );
        this.jasper.parametros.tasa = this.solicitudComponent.registro.tasa;
        this.jasper.parametros.frecuencia =
            this.solicitudComponent.registro.mdatos.nfrecuencia;

        this.jasper.agregarparametrosgenerales();
        this.jasper.agregarParametrosCore();
        this.rqMantenimiento.mdatos.parametros = this.jasper.parametros;
    }

    private fijaragenciaSucursal() {
        for (const i in this.lsucursales) {
            if (this.lsucursales.hasOwnProperty(i)) {
                const reg: any = this.lsucursales[i];
                if (reg.value === this.mcampos.csucursal) {
                    this.jasper.parametros.nsucursalsimulacion = reg.label;
                }
            }
        }

        for (const i in this.lagencias) {
            if (this.lagencias.hasOwnProperty(i)) {
                const reg: any = this.lagencias[i];
                if (reg.value === this.mcampos.cagencia) {
                    this.jasper.parametros.nagenciasimulacion = reg.label;
                }
            }
        }
    }
    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (this.rqMantenimiento.ctransaccion === this.tran) {
            if (resp.cod === "OK") {
                this.iniciosolicitud = false;
                this.datosGeneralesComponent.deshabilitarEdicion();
                this.mcampos.csolicitud = resp.csolicitud;
                this.csolicitud = resp.csolicitud;
            }
        }
        if (this.rqMantenimiento.ctransaccion === 104) {
            if (resp.cod === "OK") {
                this.tablaAmortizacionComponent.postQuery(resp);
                this.solicitudComponent.mcampos.tasa = resp.tasa;
                this.solicitudComponent.mcampos.plazo = resp.plazo;
                this.solicitudComponent.mcampos.gastosliquidacion =
                    resp.gastosLiquidacion;
                this.solicitudComponent.mcampos.gastosfinanciar =
                    resp.gastosFinanciar;
                this.grabo = false;
            }
        }

        const bytes = resp.reportebyte;
        if (resp.cod === "OK" && bytes) {
            this.jasper.bytesPdf = bytes;
            this.jasper.mostrarDialogoGenerico = true;
        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
        }

        this.listasvinculados = [];
        if (!this.estaVacio(resp.LISTASVINCULADOS)) {
            this.listasvinculados = resp.LISTASVINCULADOS;
            if (resp.cod === "PER-017") {
                this.mostrarDialogoVinculaciones = true;

                // this.confirmationService.confirm({
                //   message: resp.msgusu + '<br/><br/> SOLICITAR REVISIÓN ?',
                //   header: 'Confirmación',
                //   accept: () => {
                //     this.registrarVerificacionListasVinculados();
                //   }
                // });
            }
        }
    }

    cancelarDialogoVinculacionesFamiliares() {
        this.mostrarDialogoVinculaciones = false;
    }

    cambiaCheckVinculacionesFamiliares(reg) {
        if (reg.seleccionado) {
            for (const item of this.listasvinculados) {
                if (item.cpersonavinc !== reg.cpersonavinc) {
                    item.seleccionado = false;
                }
            }
        }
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
                        this.appService.dtoServicios.mostrarMensaje(
                            this.tabid,
                            false,
                            msgs
                        );
                    }
                    var hoy = new Date();
                    var cumpleanos = new Date(reg.registro.fnacimiento);
                    var edad = hoy.getFullYear() - cumpleanos.getFullYear();
                    var m = hoy.getMonth() - cumpleanos.getMonth();
                    if (
                        m < 0 ||
                        (m === 0 && hoy.getDate() < cumpleanos.getDate())
                    ) {
                        edad--;
                    }
                    if (edad < 18) {
                        const msgs: Message[] = [];
                        msgs.push({
                            id: uuidv4(),
                            severity: "error",
                            summary:
                                "SOCIO MENOR DE EDAD, NO PUEDE ACCEDER A CRÉDITOS."
                        });
                        this.appService.dtoServicios.mostrarMensaje(
                            this.tabid,
                            false,
                            msgs
                        );
                    } else {
                        fechaNacimientoValida = true;
                    }
                } else {
                    fechaNacimientoValida = true;
                }
                if (fechaNacimientoValida) {
                    this.mcampos.cpersona = reg.registro.cpersona;
                    this.mcampos.identificacion = reg.registro.identificacion;
                    this.solicitudComponent.mfiltros.cpersona =
                        reg.registro.cpersona;
                    this.mcampos.nombre = reg.registro.nombre;
                    this.csolicitud = 0;
                    this.mcampos.csolicitud = null;
                    this.datosGeneralesComponent.habilitarEdicion();
                    this.solicitudComponent.selectRegistro(
                        this.solicitudComponent.registro
                    );
                    this.solicitudComponent.registro.cpersona =
                        reg.registro.cpersona;
                    this.consultarArregloPagos();
                    this.mostrarLovSolicitudFit();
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
                this.appService.dtoServicios.mostrarMensaje(
                    this.tabid,
                    false,
                    msgs
                );
            }
        }
    }

    mostrarLovSolicitudFit(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError("PERSONA REQUERIDA");
            return;
        }
        this.lovSolicitudFit.mcampos.cpersona = this.mcampos.cpersona;
        this.lovSolicitudFit.consultar();
        this.lovSolicitudFit.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovSolicitudFit(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.csolicitudfit = reg.registro.csolicitud;

            this.solicitudComponent.registro.cproducto = reg.registro.cproducto;
            this.solicitudComponent.fijarListaTipoProductoSinConsultarDatos(
                this.solicitudComponent.registro.cproducto
            );

            if (
                !this.solicitudComponent.existeTipoProducto(
                    reg.registro.ctipoproducto
                )
            ) {
                return;
            }
            this.solicitudComponent.registro.ctipoproducto =
                reg.registro.ctipoproducto;
            this.solicitudComponent.mostrar();

            this.solicitudComponent.registro.csolicitudexterna =
                reg.registro.csolicitud;

            this.mcampos.csucursal = reg.registro.csucursal;
            this.fijarListaAgencias(this.mcampos.csucursal);
            this.mcampos.cagencia = reg.registro.cagencia;

            this.solicitudComponent.mcampos.fitcfrecuencia =
                reg.registro.cfrecuencia;
            this.solicitudComponent.mcampos.fitctabla = reg.registro.ctabla;
            this.solicitudComponent.mcampos.fitnumerocuotas =
                reg.registro.numerocuotas;
            this.solicitudComponent.mcampos.fitdiapago = reg.registro.diapago;
            this.solicitudComponent.mcampos.fitfiniciopagos =
                reg.registro.finiciopagos;
            this.solicitudComponent.mcampos.fitplazo = reg.registro.plazo;
            this.solicitudComponent.mcampos.fittasa = reg.registro.tasa;
            this.solicitudComponent.mcampos.fitmonto = reg.registro.monto;
            this.solicitudComponent.mcampos.fitvalorcuota =
                reg.registro.valorcuota;
            this.solicitudComponent.mcampos.fitcuotasgracia =
                reg.registro.cuotasgracia;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA = "PRODCARTERAACTIVOS";
        this.addConsultaCatalogos(
            "PRODUCTO",
            null,
            this.solicitudComponent.lproducto,
            null,
            "pk.cproducto",
            this.componentehijo
        );

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (
            !this.estaVacio(this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA) &&
            this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA ==
            "PRODCARTERAACTIVOS"
        ) {
            super.llenaListaCatalogo(
                this.solicitudComponent.lproducto,
                resp.PRODUCTO,
                "pk.cproducto",
                true,
                this.componentehijo
            );
            this.solicitudComponent.ltipoproductototal = resp.TIPOPRODUCTO;

            this.consultarCatalogosAdicionales();
        }
    }

    consultarCatalogosAdicionales(): void {
        this.encerarConsultaCatalogos();
        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.lsucursales,
            super.llenaListaCatalogo,
            "pk.csucursal"
        );

        const consultaAgencia = super.crearConsulta(
            "TgenAgencia",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos(
            "AGENCIA",
            consultaAgencia,
            this.lagenciastotal,
            this.llenarAgenciasTodas,
            null,
            this.componentehijo
        );

        if (!this.estaVacio(this.solicitudComponent.registro.cproducto)) {
            const mfiltrosFrec: any = {
                pk_cmodulo: 7,
                pk_cproducto: this.solicitudComponent.registro.cproducto,
                pk_ctipoproducto:
                    this.solicitudComponent.registro.ctipoproducto,
                activo: true,
            };
            const consultaFrec = super.crearConsulta(
                "TcarProductoFrecuencias",
                "Y",
                "t.pk.cfrecuecia",
                null,
                null,
                mfiltrosFrec
            );
            consultaFrec.addSubquery(
                "TgenFrecuencia",
                "nombre",
                "nfrecuencia",
                "i.pk = t.pk.cfrecuecia"
            );
            consultaFrec.cantidad = 100;
            this.addConsultaCatalogos(
                "FRECUENCIAS",
                consultaFrec,
                this.solicitudComponent.lfrecuenciainteres,
                super.llenaListaCatalogo,
                "pk.cfrecuecia",
                this.componentehijo,
                true,
                "mdatos.nfrecuencia"
            );
        }
        const consultaTipoTamortizacion = super.crearConsulta(
            "TcarTipoTablaAmortizacion",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos(
            "TIPOTABLAAMORTIZACION",
            consultaTipoTamortizacion,
            this.solicitudComponent.ltablaamortizacion,
            super.llenaListaCatalogo,
            "pk"
        );

        const consultaBaseCalculo = super.crearConsulta(
            "TgenBaseCalculo",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos(
            "BASECALCULO",
            consultaBaseCalculo,
            this.solicitudComponent.lbasecalculo,
            super.llenaListaCatalogo,
            "pk"
        );

        const consultaTipoArreglo = super.crearConsulta(
            "TcarTipoArregloPago",
            "Y",
            "t.nombre",
            {},
            { pk: "not in ('DIF')" }
        );
        consultaTipoArreglo.cantidad = 30;
        this.addConsultaCatalogos(
            "TIPOARREGLO",
            consultaTipoArreglo,
            this.solicitudComponent.ltipoarreglo,
            super.llenaListaCatalogo,
            "pk",
            null,
            false
        );

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(
        pLista: any,
        pListaResp,
        campopk,
        agregaRegistroVacio = true,
        componente = null
    ): any {
        componente.lagenciastotal = pListaResp;
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];

        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (
                    reg !== undefined &&
                    reg.value !== null &&
                    reg.pk.csucursal === Number(csucursal)
                ) {
                    this.lagencias.push({
                        label: reg.nombre,
                        value: reg.pk.cagencia,
                    });
                }
            }
        }
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.mcampos.cagencia = this.lagencias[0].value;
        }
    }

    public consultarArregloPagos() {
        if (!this.esarreglopago) {
            return;
        }

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "SALDOARREGLOPAGOS";
        rqConsulta.cpersona = this.mcampos.cpersona;
        this.appService.dtoServicios
            .ejecutarConsultaRest(rqConsulta, {
                tabindex: this.tabindex,
                baseurl: environment.ZIMA_CORE_API,
            })
            .subscribe(
                (resp) => {
                    this.appService.dtoServicios.llenarMensaje(
                        this.tabid,
                        resp,
                        { muestraexito: false }
                    ); // solo presenta errores.
                    if (resp.cod !== "OK") {
                        return;
                    }
                    this.lregistros = resp.LOPER;
                },
                (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
    }

    public actualizarMontoArregloPagos() {
        this.montoarreglopagos = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const r: any = this.lregistros[i];
                if (r.aprobar) {
                    this.montoarreglopagos =
                        this.montoarreglopagos + r.scapital;
                }
            }
        }
        this.solicitudComponent.registro.montooriginal = this.montoarreglopagos;
    }
}
