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
import { GarantiasRelacionComponent } from "../../solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component";
import { environment } from "src/environments/environment";
import { DpfVigentesComponent } from "../../solicitudingreso/submodulos/dpfvigentes/componentes/dpfvigentes.component";
import { ResumenBalanceComponent } from "@cima/modulos/personas/balancesocio/balancegeneral/componentes/_resumenBalance.component";
import { ValidacionListasNegrasComponent } from "@cima/util/shared/componentes/validacionListasNegras.component";
import { SharedModule } from "@cima/util/shared/shared.module";
import { JasperModule } from "@cima/util/componentes/jasper/jasper.module";
import { ValidadorHuellaTramitesComponent } from "@cima/modulos/biometria/huella/util/validadorhuellatramites/validadorHuellaTramites.component";
import { Message } from "@cima/libreria/Message";
import { v4 as uuidv4 } from 'uuid';


@Component({
    selector: "app-solicitud-simulacion",
    templateUrl: "solicitudSimulacion.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, TablaAmortizacionComponent, JasperModule, GarantiasRelacionComponent, ValidadorHuellaTramitesComponent, DpfVigentesComponent,
        SolicitudComponent, DatosGeneralesComponent, ResumenBalanceComponent],
})
export class SolicitudSimulacionComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(TablaAmortizacionComponent, { static: true })
    tablaAmortizacionComponent: TablaAmortizacionComponent;

    @ViewChild(GarantiasRelacionComponent, { static: false })
    garantias: GarantiasRelacionComponent;

    @ViewChild(DpfVigentesComponent, { static: false })
    plazofijo: DpfVigentesComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    @ViewChild("tblapagos", { static: false })
    public jasper: JasperComponent;

    //Componente para el resumen del balance
    @ViewChild(ResumenBalanceComponent, { static: true })
    resumenBalanceComponent: ResumenBalanceComponent;

    private csolicitud = 0;

    public iniciosolicitud = false;

    public lsucursales: SelectItem[] = [{ label: "...", value: null }];

    public lagenciastotal: any = [];

    public lagencias: SelectItem[] = [{ label: "...", value: null }];

    public lventanillastotal: any = [];
    public lventanillas: SelectItem[] = [{ label: "...", value: null }];

    public montoarreglopagos = 0;

    public esarreglopago = false;

    public listasnegras: any = [];

    public listasvinculados: any = [];

    public mostrarDialogoVinculaciones = false;

    public disabledropdown = false;
    public digitalizarDocumentos: boolean = false;

    //Variable para controlar el acceso a la informacion del balance si existe la persona
    infoValidada: boolean = false;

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
        if (this.tran === 100) {
            this.iniciosolicitud = true;
        }
        if (this.tran === 105 || this.tran == 108) {
            this.esarreglopago = true;
        }
        if (this.tran == 107) {
            this.esarreglopago = true;
            this.disabledropdown = true;
        }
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
        this.tablaAmortizacionComponent.mcampos.csolicitud = this.csolicitud;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) { }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        if (this.estaVacio(this.mcampos?.pkventanilla) && this.estaVacio(this.mcampos?.pkventanilla?.cventanillaextension)) {
            return this.mostrarMensajeError("LA VENTANILLA DE EXTENSIÓN ES REQUERIDA");
        }

        this.solicitudComponent.registro.cventanillaextension = this.mcampos.pkventanilla.cventanillaextension;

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

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 100;
        this.rqMantenimiento.essimulacion = false;
        this.rqMantenimiento.generarreporte = false;
        this.rqMantenimiento.asistenciamedica = this.datosGeneralesComponent.mcampos.asistenciamedica;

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
                this.rqMantenimiento.loperacionarreglopagos.length <= 0 ||
                this.montoarreglopagos === 0
            ) {
                super.mostrarMensajeError(
                    "SELECCIONE UNA OPERACIÓN A REALIZAR ARREGLO DE PAGOS"
                );
                return;
            }
            if (
                this.solicitudComponent.registro.montooriginal <
                this.montoarreglopagos
            ) {
                super.mostrarMensajeError(
                    "EL MONTO DE LA SOLICITUD NO PUEDE SER MENOR AL CAPITAL PENDIENTE DE PAGO DE LAS OPERACION A REALIZAR EL ARREGLO DE PAGOS"
                );
                return;
            }

            if (this.tran === 108) {
                // si es alivio financiero
                this.solicitudComponent.registro.esaliviofinanciero = 1;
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

        if (!this.solicitudComponent.validarCondiciones()) {
            return;
        }

        // this.solicitudComponent.crearDtoMantenimiento(1);
        super.addMantenimientoPorAlias(
            this.solicitudComponent.alias,
            this.solicitudComponent.getMantenimiento(1)
        );

        if (this.garantias) {
            super.addMantenimientoPorAlias(
                this.garantias.alias,
                this.garantias.getMantenimiento(6)
            );
        }

        /*  if (!this.estaVacio(this.direccion)) {
             this.rqMantenimiento.direccion = this.direccion;
         } */


        super.grabar({
            multiplecommit: false,
            baseurl: environment.ZIMA_TRAMITES_API,
        });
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

        if (this.solicitudComponent.registro.backtoback && this.tran === 104) {
            if (this.solicitudComponent.mcampos.montoplazofijo <= this.solicitudComponent.registro.montooriginal) {
                this.mostrarMensajeError("EL MONTO DE PLAZO FIJO DEBE SER MAYOR AL MONTO DEL CRÉDITO");
                return;
            }
        }

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 104;
        this.rqMantenimiento.essimulacion = true;
        this.rqMantenimiento.plazo = this.solicitudComponent.mcampos.plazo;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        this.encerarRqMantenimiento();
        if (!this.estaVacio(this.solicitudComponent.registro.cproducto) && !this.estaVacio(this.solicitudComponent.registro.ctipoproducto)
            && Number(this.solicitudComponent.registro.cproducto) === 1 && Number(this.solicitudComponent.registro.ctipoproducto) === 11) {
            if (!this.estaVacio(this.solicitudComponent.mcampos.montoplazofijo)) {
                this.rqMantenimiento.montoplazofijo = this.solicitudComponent.mcampos.montoplazofijo.toFixed(2);
            }
            if (!this.estaVacio(this.solicitudComponent.mcampos.tasaplazofijo)) {
                this.rqMantenimiento.tasaplazofijo = this.solicitudComponent.mcampos.tasaplazofijo.toFixed(2);
            }
        }
        if (!this.estaVacio(this.solicitudComponent.registro.cproducto) && !this.estaVacio(this.solicitudComponent.registro.ctipoproducto) &&
            Number(this.solicitudComponent.registro.cproducto) === 2 && Number(this.solicitudComponent.registro.ctipoproducto) === 3) {
            if (!this.estaVacio(this.solicitudComponent.mcampos.montovalorcomercial)) {
                this.rqMantenimiento.montovalorcomercial = this.solicitudComponent.mcampos.montovalorcomercial.toFixed(2);
                this.rqMantenimiento.aniofabrica = Number(this.solicitudComponent.mcampos.aniofabrica);
                this.rqMantenimiento.ctipovehiculo = Number(this.solicitudComponent.mcampos.ctipovehiculo);
            }
        }
        if (this.esarreglopago) {
            this.solicitudComponent.registro.ctipoarreglopago =
                this.mcampos.ctipoarreglopagos;
            this.rqMantenimiento.loperacionarreglopagos = this.lregistros;
            if (
                this.rqMantenimiento.loperacionarreglopagos.length <= 0 ||
                this.montoarreglopagos === 0
            ) {
                super.mostrarMensajeError(
                    "SELECCIONE UNA OPERACIÓN A REALIZAR ARREGLO DE PAGOS"
                );
                return;
            }
            if (
                this.solicitudComponent.registro.montooriginal <
                this.montoarreglopagos
            ) {
                super.mostrarMensajeError(
                    "EL MONTO DE LA SOLICITUD NO PUEDE SER MENOR AL CAPITAL PENDIENTE DE PAGO DE LAS OPERACION A REALIZAR EL ARREGLO DE PAGOS"
                );
                return;
            }
            if (this.tran === 108) {
                // si es alivio financiero
                this.solicitudComponent.registro.esaliviofinanciero = 1;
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

        if (!this.solicitudComponent.validarCondiciones()) {
            return;
        }
        super.addMantenimientoPorAlias(
            this.solicitudComponent.alias,
            this.solicitudComponent.getMantenimiento(1)
        );

        if (this.garantias) {
            super.addMantenimientoPorAlias(
                this.garantias.alias,
                this.garantias.getMantenimiento(6)
            );
        }

        if (this.plazofijo) {
            this.plazofijo.registro.esnuevo = true;
            super.addMantenimientoPorAlias(
                this.plazofijo.alias,
                this.plazofijo.getMantenimiento(7)
            );
        }

        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    encerarRqMantenimiento() {
        delete this.rqMantenimiento.montovalorcomercial;
        delete this.rqMantenimiento.aniofabrica;
        delete this.rqMantenimiento.ctipovehiculo;
        delete this.rqMantenimiento.montoplazofijo;
        delete this.rqMantenimiento.tasaplazofijo;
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
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = "7/sim_tablaamortizacion.jasper";
        this.jasper.nombreArchivo = "TABLA_PAGOS_SIM";

        // Agregar parametros
        this.jasper.parametros.nsucursalsimulacion = this.appService.dtoServicios.mradicacion.nsucursal;
        this.jasper.parametros.nagenciasimulacion = this.appService.dtoServicios.mradicacion.nagencia;
        if (!this.estaVacio(this.mcampos.csucursal)) {
            this.fijaragenciaSucursal();
        }
        this.jasper.parametros.moneda = this.solicitudComponent.registro.mdatos.nmoneda;
        this.jasper.parametros.cuotas = this.solicitudComponent.registro.numerocuotas;
        this.jasper.parametros.monto = Number(this.solicitudComponent.registro.montooriginal.toFixed(2));
        this.jasper.parametros.tasa = this.solicitudComponent.registro.tasa;
        this.jasper.parametros.frecuencia = this.solicitudComponent.registro.mdatos.nfrecuencia;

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
        if (this.rqMantenimiento.ctransaccion === 100) {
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

                if (resp.LSOLGAR && this.garantias) {
                    this.garantias.completarGarantias(resp.LSOLGAR);
                }
            }
        }

        const bytes = resp.reportebyte;
        if (resp.cod === "OK" && bytes) {
            const formatoexportar = this.rqMantenimiento?.mdatos?.parametros?.formatoexportar;
            if (formatoexportar) {
                this.jasper.formatoexportar = formatoexportar;
                if (this.rqMantenimiento.mdatos.parametros.formatoexportar === 'pdf') {
                    this.jasper.bytesPdf = bytes;
                    this.jasper.mostrarDialogoGenerico = true;
                } else {
                    this.jasper.descargarBytes(bytes);
                }
            } else {
                this.jasper.bytesPdf = bytes;
                this.jasper.mostrarDialogoGenerico = true;
            }


        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        this.listasvinculados = [];
        if (!this.estaVacio(resp.LISTASVINCULADOS)) {
            this.listasvinculados = resp.LISTASVINCULADOS;
            if (resp.cod === "PER-017") {
                this.mostrarDialogoVinculaciones = true;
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
        this.lovPersonas.rqConsulta.mdatos = {
            personadireccion: true,
            tipodireccion: '2'
        }
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {

            //Se realiza la validacion del canton del cliente
            //const direccion = reg.registro.direccion;
            /*             if (this.estaVacio(direccion)) {
                            this.mostrarMensajeError("NO TIENE DEFINIDA UNA DIRECCIÓN PRINCIPAL DEL NEGOCIO.");
                            return;
                        } */

            //this.direccion = direccion;
            /*const cpprovincia = direccion.cpprovincia;
            const ccanton = direccion.ccanton;

            const agenciauser = this.lagenciastotal.find(agencia => agencia.pk.cagencia == this.appService.dtoServicios.mradicacion.cagencia && agencia.pk.csucursal == this.appService.dtoServicios.mradicacion.csucursal);
            if (agenciauser) {
                if (agenciauser.cpprovincia != cpprovincia || agenciauser.ccanton != ccanton) {
                    this.mostrarMensajeError("LA DIRECCIÓN PRINCIPAL DEL NEGOCIO DEBE SER IGUAL A LA DIRECCIÓN DE LA AGENCIA.");
                    return;
                }
            } else {
                this.mostrarMensajeError("NO SE ENCONTRO LA DIRECCIÓN DE LA AGENCIA.");
                return;
            }*/

            try {
                this.solicitudComponent.mfiltros = {};
                var fechaNacimientoValida = false;
                if (reg.registro.tipoidentificacion === "C") {
                    if (reg.registro.fnacimiento == null) {
                        const msgs: Message[] = [];
                        msgs.push({ id: uuidv4(), severity: "error", summary: "Registre la Fecha de nacimiento del socio." });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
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
                        msgs.push({ id: uuidv4(), severity: "error", summary: "SOCIO MENOR DE EDAD, NO PUEDE ACCEDER A CRÉDITOS." });
                        this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
                    } else {
                        fechaNacimientoValida = true;
                    }
                } else {
                    fechaNacimientoValida = true;
                }
                if (fechaNacimientoValida) {
                    this.mcampos.cpersona = reg.registro.cpersona;
                    this.mcampos.identificacion = reg.registro.identificacion;
                    this.solicitudComponent.mfiltros.cpersona = reg.registro.cpersona;
                    this.mcampos.nombre = reg.registro.nombre;
                    this.csolicitud = 0;
                    this.mcampos.csolicitud = null;
                    this.datosGeneralesComponent.habilitarEdicion();
                    this.solicitudComponent.selectRegistro(this.solicitudComponent.registro);
                    this.solicitudComponent.registro.cpersona = reg.registro.cpersona;
                    if (this.garantias) {
                        this.garantias.mcampos.cpersona = reg.registro.cpersona;
                    }

                    this.solicitudComponent.tipopersona = reg.registro.tp;
                    this.solicitudComponent.consultaProducto();
                    this.consultarArregloPagos();

                    //Seccion que consulta el resumento del balance
                    this.infoValidada = true;
                    this.resumenBalanceComponent.mfiltros.pk_cpersona = reg.registro.cpersona;
                    this.resumenBalanceComponent.consultar();
                }

                if (reg.registro.tp === 'N') {
                    this.solicitudComponent.registro.firmadigital = this.digitalizarDocumentos ? reg.registro.firmadigital : false;
                } else {
                    this.solicitudComponent.registro.firmadigital = false
                }

            } catch (error) {
                const msgs: Message[] = [];
                msgs.push({ id: uuidv4(), severity: "error", summary: "Problemas al obtener la edad del socio." });
                this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
            }
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        this.rqConsultaCatalogos.mdatos.CODIGOCONSULTA = "PRODCARTERAACTIVOS";
        this.addConsultaCatalogos("PRODUCTO", null, this.solicitudComponent.lproducto, null, "pk.cproducto", this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        let ldigdocumentos = resp.TCARPARAMETROS;
        if (ldigdocumentos && ldigdocumentos.length > 0) {
            this.digitalizarDocumentos = ldigdocumentos[0].texto === 'true' ? true : false;
        } else {
            this.digitalizarDocumentos = false;
        }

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
        if (!this.estaVacio(resp.TIPOARREGLO) && this.tran == 107) {
            this.mcampos.ctipoarreglopagos = resp.TIPOARREGLO[0]["pk"];
        }
    }

    consultarCatalogosAdicionales(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta("TgenSucursal", "Y", "t.nombre", {}, {});
        consultaSucursal.cantidad = 100;
        this.addConsultaCatalogos("SUCURSAL", consultaSucursal, this.lsucursales, super.llenaListaCatalogo, "pk.csucursal");

        const consultaAgencia = super.crearConsulta("TgenAgencia", "Y", "t.nombre", {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos("AGENCIA", consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        if (!this.estaVacio(this.solicitudComponent.registro.cproducto)) {
            const mfiltrosFrec: any = {
                pk_cmodulo: 7,
                pk_cproducto: this.solicitudComponent.registro.cproducto,
                pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto,
                activo: true,
            };
            const consultaFrec = super.crearConsulta("TcarProductoFrecuencias", "Y", "t.pk.cfrecuecia", null, null, mfiltrosFrec);
            consultaFrec.addSubquery("TgenFrecuencia", "nombre", "nfrecuencia", "i.pk = t.pk.cfrecuecia");
            consultaFrec.cantidad = 100;
            this.addConsultaCatalogos("FRECUENCIAS", consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, "pk.cfrecuecia", this.componentehijo, true, "mdatos.nfrecuencia");
        }

        const consultaTipoTamortizacion = super.crearConsulta("TcarTipoTablaAmortizacion", "Y", "t.nombre", {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos("TIPOTABLAAMORTIZACION", consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, "pk");

        const consultaBaseCalculo = super.crearConsulta("TgenBaseCalculo", "Y", "t.nombre", {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos("BASECALCULO", consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, "pk");

        const filtroEsp =
            this.tran == 107 ? { pk: "in ('NOV')" } : { pk: "not in ('DIF', 'NOV')" };
        const consultaTipoArreglo = super.crearConsulta("TcarTipoArregloPago", "Y", "t.nombre", {}, filtroEsp);
        consultaTipoArreglo.cantidad = 30;
        this.addConsultaCatalogos("TIPOARREGLO", consultaTipoArreglo, this.solicitudComponent.ltipoarreglo, super.llenaListaCatalogo, "pk", null, false);

        //PARAMETRIZACION DIGITALIZACION DE DOCUMENTOS
        const mfiltroparametros = {
            "pk_codigo": "DIGITALIZAR_DOCUMENTOS"
        };
        const consultaDigDocumentos = super.crearConsulta('TcarParametros', 'Y', 't.nombre', mfiltroparametros, null, null);
        this.addConsultaCatalogos('TCARPARAMETROS', consultaDigDocumentos, null, null);

        const consultaVentanilla = super.crearConsulta("TgenVentanillaExtension", "Y", "t.pk.cventanillaextension", {}, {});
        consultaVentanilla.cantidad = 500;
        this.addConsultaCatalogos("VENTANILLA", consultaVentanilla, this.lventanillastotal, this.llenarVetanillasTodas, null, this.componentehijo);

        this.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;

        if (componente.lsucursales.length > 1) {
            componente.mcampos.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
            componente.fijarListaAgencias(componente.mcampos.csucursal);
        }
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
            this.fijasVentanillas(this.mcampos.csucursal, this.mcampos.cagencia);
        }
    }

    public llenarVetanillasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lventanillastotal = pListaResp;
        const csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
        const cagencia = componente.appService.dtoServicios.mradicacion.cagencia;

        const cventanillaextension = componente.appService.dtoServicios.mradicacion['cvent'];
        const ccompania = componente.appService.dtoServicios.mradicacion.ccompania;

        componente.mcampos.pkventanilla = { csucursal, cagencia, ccompania, cventanillaextension };

        componente.fijasVentanillas(csucursal, cagencia);
    }

    fijasVentanillas(csucursal: any, cagencia: any) {
        const ccompania = this.appService.dtoServicios.mradicacion.ccompania;

        this.lventanillas = [
            ...this.lventanillastotal
                .filter((reg: any) => reg?.pk?.csucursal === csucursal && reg?.pk?.cagencia === cagencia && reg?.pk?.ccompania === ccompania) // Filtrar por sucursal
                .map((reg: any) => ({ label: reg.nombre, value: reg.pk })) // Transformar al formato deseado
        ];

        if (this.lventanillas.length > 0 && this.estaVacio(this.mcampos.pkventanilla?.cventanillaextension)) {
            this.mcampos.pkventanilla = this.lventanillas[0].value;
        }
    }


    public consultarArregloPagos() {
        if (!this.esarreglopago) {
            return;
        }

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "SALDOARREGLOPAGOS";
        rqConsulta.cpersona = this.mcampos.cpersona;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                (resp) => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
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
                    this.montoarreglopagos = this.montoarreglopagos + r.scapital;
                }
            }
        }
        this.solicitudComponent.registro.montooriginal = this.montoarreglopagos;
    }

    public actualizarTipoArregloPagos() {
        this.datosGeneralesComponent.ctipoarreglopago = this.mcampos.ctipoarreglopagos;
        this.actualizarMontoArregloPagos();
    }

    muostrarGarantia(): boolean {
        // Cuando se selecciona la persoan en la pg principal puede que garantias este escondido por eso se llena la persona aqui
        return this.solicitudComponent.registro.backtoback && this.tran == 100;
    }

    mostrarDpfVigentes(): boolean {
        // muestra los dpf vigentes por la transaccion (simulacion de credito) y si es backtoback
        // return this.solicitudComponent.registro.backtoback && this.tran === 104;
        //Se deshabilito para que los valores de la garantia se ingrese manualmente sin tener que crearse un dpf
        return false;
    }


}
