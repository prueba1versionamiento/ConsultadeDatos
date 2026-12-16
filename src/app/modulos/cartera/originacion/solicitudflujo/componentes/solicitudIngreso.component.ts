import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovSolicitudesComponent } from '../../../lov/solicitudes/componentes/lov.solicitudes.component';

import { DatosGeneralesComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datosGenerales.component';
import { SolicitudComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_solicitud.component';
import { DatosComponent } from '../../solicitudingreso/submodulos/datosgenerales/componentes/_datos.component';

import { TablaAmortizacionComponent } from '../../solicitudingreso/submodulos/tablaamortizacion/componentes/_tablaAmortizacion.component';
import { PersonasRelacionComponent } from '../../solicitudingreso/submodulos/personasrelacion/componentes/_personasRelacion.component';
import { SegurosComponent } from '../../solicitudingreso/submodulos/seguros/componentes/_seguros.component';
import { CuentasDebitoComponent } from '../../solicitudingreso/submodulos/cuentasdebito/componentes/_cuentasDebito.component';
import { GastosLiquidacionComponent } from '../../solicitudingreso/submodulos/gastosliquidacion/componentes/_gastosLiquidacion.component';
import { GarantiasRelacionComponent } from '../../solicitudingreso/submodulos/garantiasrelacion/componentes/_garantiasRelacion.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { TramiteDatosComponent } from '@cima/modulos/bpm/util/tramitedatos/componentes/tramiteDatos.component';
import { ResumenBalanceComponent } from '@cima/modulos/personas/balancesocio/balancegeneral/componentes/_resumenBalance.component';
import { PersonasVerificacionComponent } from '../../solicitudingreso/submodulos/personasverificacion/componentes/_personasVerificacion.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { ScoreComponent } from '../../solicitudingreso/submodulos/score/componentes/_score.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';

@Component({
    selector: 'app-solicitud-ingreso',
    templateUrl: 'solicitudIngreso.html',
    standalone: true,
    imports: [
        SharedModule, DatosGeneralesComponent, SolicitudComponent, DatosComponent, TablaAmortizacionComponent, PersonasRelacionComponent, SegurosComponent, CuentasDebitoComponent,
        GastosLiquidacionComponent, TramiteDatosComponent, GarantiasRelacionComponent, JasperModule, PersonasVerificacionComponent, ScoreComponent, CardModule, TagModule,
        ResumenBalanceComponent
    ],
})
export class SolicitudIngresoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('solicitud', { static: false })
    public solicitud: JasperComponent;

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovSolicitudesComponent, { static: false })
    private lovSolicitudes: LovSolicitudesComponent;

    @ViewChild(DatosGeneralesComponent, { static: true })
    datosGeneralesComponent: DatosGeneralesComponent;

    @ViewChild(SolicitudComponent, { static: true })
    solicitudComponent: SolicitudComponent;

    @ViewChild(DatosComponent, { static: true })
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

    @ViewChild(GarantiasRelacionComponent, { static: true })
    garantias: GarantiasRelacionComponent;

    @ViewChild(TramiteDatosComponent, { static: true })
    tramiteDatosComponent: TramiteDatosComponent;

    //Componente para el resumen del balance
    @ViewChild(ResumenBalanceComponent, { static: true })
    resumenBalanceComponent: ResumenBalanceComponent;

    @ViewChild("personasVerificacionComponent", { static: false })
    personasVerificacionComponent: PersonasVerificacionComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    @ViewChild(ScoreComponent, { static: true })
    private scoreComponet: ScoreComponent;

    private csolicitud = 0;

    public listasnegras: any = [];

    public mostrarMotivosNegacion = false;

    public mostralscore = false;
    public mostralscoremodal = false;
    calificacionScore: any = {};

    dataApi =
        {
            "label": [{ "label": "", "value": {} }]
        };


    categorias: any[] = [];
    categoriaSeleccionada: any = null;
    totalGeneral: number = 0;
    totalDimension: number = 0
    resultado: any = "";

    //Variable para controlar el acceso a la informacion del balance si existe la persona
    infoValidada: boolean = false;

    public mostrarRequisitosProceso = false;

    //Se agrega este campo para validar si se puede grabar o no cuando el asesor debe verificar la información de las personas
    personasVerificacion: any;
    lagenciastotal: SelectItem[] = [{ label: '...', value: null }];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'ABSTRACT', 'CREASOLICITUDINGRESO', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        // Primero asignar componentes antes de iniciar
        // this.componentebpm = this.bpmDatosComponent;
        // this.componentebpm.componenteprincipal = this.solicitudComponent;
        // this.componentebpm.esdocsporproducto = true;
        // this.rqMantenimiento.BPMALIASREGISTRO = this.solicitudComponent.alias;

        super.init(this.formFiltros, this.route);
        try {
            this.datosGeneralesComponent.accionesEditar.cancelar();
        } catch (error) {
        }
        this.consultarCatalogos();

    }

    seleccionar(cat: any) {
        this.categoriaSeleccionada = cat;
    }


    procesarDatos() {
        this.totalGeneral = 0;
        this.totalDimension = 0;
        // Transformamos el objeto en un Array para la tabla
        this.categorias = Object.entries(this.dataApi).map(([key, items]) => {
            // Calculamos la suma de este bloque
            let dimesion: any = items;

            const sumaBloque = dimesion.variables.reduce((acc, curr: any) => {
                const val = parseFloat(curr.peso);
                return isNaN(val) ? acc : acc + val;
            }, 0);

            this.totalGeneral += sumaBloque;
            this.totalDimension += dimesion.totalScore;
            return {
                titulo: key, // razon1, razon2, etc.
                datos: dimesion.variables,
                total: sumaBloque,
                totalDimension: dimesion.totalScore
            };
        });
    }


    /* procesarDatos() {
         this.totalGeneral = 0;
 
         // Transformamos el objeto en un Array para la tabla
         this.categorias = Object.entries(this.dataApi).map(([key, items]) => {
             // Calculamos la suma de este bloque
 
             const sumaBloque = items.values. reduce((acc, curr: any) => {
                 const val = parseFloat(curr.peso);
                 return isNaN(val) ? acc : acc + val;
             }, 0);
 
             this.totalGeneral += sumaBloque;
 
             return {
                 titulo: key, // razon1, razon2, etc.
                 datos: items,
                 total: sumaBloque
             };
         });
     }*/

    esNumero(val: string): boolean {
        return !isNaN(parseFloat(val));
    }

    consultaScore() {
        this.rqConsulta.csolicitud = this.csolicitud;
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTASCORE';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar({ baseurl: environment.ZIMA_TRAMITES_API });
    }


    ngAfterViewInit() {
        this.tramiteDatosComponent.initTramite(this.route, this.componentehijo, this.solicitudComponent);
        this.componentehijo.componenteprincipal = this.tramiteDatosComponent;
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
    public consultar() {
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

        const mfiltroFechaGeneraSolicitud = {};
        mfiltroFechaGeneraSolicitud['pk.codigo'] = 'FECHAGENERASOLICITUD';
        const consGeneraSolicitud = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitud, null);
        this.addConsultaPorAlias('FGENERASOLICITUD', consGeneraSolicitud);

        const mfiltroFechaGeneraSolicitudActa48 = {};
        mfiltroFechaGeneraSolicitudActa48['pk.codigo'] = 'FGENERASOLICITUDACTA48';
        const consGeneraSolicitudActa48 = super.crearConsulta('TcarParametros', 'N', 't.pk', mfiltroFechaGeneraSolicitudActa48, null);
        this.addConsultaPorAlias('FGENERASOLICITUDACTA48', consGeneraSolicitudActa48);

        if (this.mod === 7 && this.tran === 119) {
            const mFiltrotSostenible = { 't.pk =': 9480 };
            const contSostenible = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltrotSostenible);
            this.addConsultaPorAlias('CCATTRANSSOTENIBLE', contSostenible);

            const mFiltroeEnergetica = { 't.pk =': 9481 };
            const conseEnergetica = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltroeEnergetica);
            this.addConsultaPorAlias('CCATEENERGETICA', conseEnergetica);

            const mFiltroeCircular = { 't.pk =': 9482 };
            const conseCircular = super.crearConsulta('TgenCatalogo', 'N', 't.pk', null, mFiltroeCircular);
            this.addConsultaPorAlias('CCATECIRCULAR', conseCircular);
        }
    }

    private fijarFiltrosConsulta() {
        // El componente de BPM llena la variable mfiltros del componenteprincipal
        this.csolicitud = this.mfiltros.pk;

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
        return this.solicitudComponent.validaFiltrosRequeridos() && this.datosComponent.validaFiltrosRequeridos()
            && this.cuentasDebitoComponent.validaFiltrosRequeridos() && this.personasRelacionComponent.validaFiltrosRequeridos()
            && this.segurosComponent.validaFiltrosRequeridos() && this.gastosLiquidacionComponent.validaFiltrosRequeridos() && this.garantias.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.solicitudComponent.postQuery(resp);
        this.datosComponent.postQuery(resp);
        this.cuentasDebitoComponent.postQuery(resp);
        this.personasRelacionComponent.postQuery(resp);
        this.segurosComponent.postQuery(resp);
        this.gastosLiquidacionComponent.postQuery(resp);
        this.garantias.postQuery(resp);
        this.datosGeneralesComponent.postQuery(resp);


        this.scoreComponet.mcampos.csolicitud = this.solicitudComponent.registro.pk;
        this.scoreComponet.consultar();


        if (this.csolicitud !== 0) {
            this.editable = false;
        }
        this.mcampos.csolicitud = this.solicitudComponent.registro.pk;
        this.solicitudComponent.mfiltros.cpersona = this.solicitudComponent.registro.cpersona;
        this.solicitudComponent.mcampos.gastosliquidacion = this.gastosLiquidacionComponent.mcampos.totalgastos;
        this.solicitudComponent.mcampos.gastosfinanciar = this.gastosLiquidacionComponent.mcampos.totalfinanciar;
        this.datosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.cuentasDebitoComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.personasRelacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.segurosComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.gastosLiquidacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        this.garantias.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
        if (this.mod === 7 && (this.tran === 450 || this.tran === 456 || this.tran === 452)) {
            this.personasVerificacionComponent.mcampos.csolicitud = this.csolicitud;
            this.personasVerificacionComponent.mcampos.cpersona = this.solicitudComponent.registro.cpersona;
            this.personasVerificacionComponent.mcampos.idtramite = this.solicitudComponent.mcampos.idtramite;
            this.personasVerificacionComponent.mcampos.ctipotarea = this.solicitudComponent.mcampos.ctipotarea;
            this.personasVerificacionComponent.consultar();
        }

        this.tablaAmortizacionComponent.consultar();

        // Llenar datos de producto para los documentos y consultar documentos
        this.tramiteDatosComponent.enproceso = false;
        this.tramiteDatosComponent.initDocumentosRequisitos(this.solicitudComponent);
        //this.tramiteDatosComponent.crearDtoConsulta(this.solicitudComponent);

        this.enproceso = false;
        this.consultarCatalogosFrecuencias();
        //Seccion que consulta el resumento del balance
        this.infoValidada = true;
        this.resumenBalanceComponent.mfiltros.pk_cpersona = this.solicitudComponent.registro.cpersona;
        this.resumenBalanceComponent.mcampos.csolicitud = this.solicitudComponent.registro.pk;
        this.resumenBalanceComponent.consultar();

        if (!this.estaVacio(resp.FGENERASOLICITUD)) {
            this.mcampos.fingreso = resp.TCARSOLICITUD.fingreso;
            this.mcampos.paramFechaSolicituNueva = resp.FGENERASOLICITUD.numero;
        }

        if (!this.estaVacio(resp.FGENERASOLICITUDACTA48)) {
            this.mcampos.fingreso = resp.TCARSOLICITUD.fingreso;
            this.mcampos.paramFechaSolicitudNuevaActa48 = resp.FGENERASOLICITUDACTA48.numero;
        }
    }

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        if (this.tran === 120 && this.mcampos.csolicitud === undefined) {
            super.mostrarMensajeError('INGRESE SOLICITUD A APROBAR');
            return;
        }
        if (this.tran === 119) {

            if (this.solicitudComponent.registro.ctipoproducto === 11) {
                if (!this.validarPersonasRelacion()) {
                    return;
                }
            }
            if (!this.validarPorGarantia()) {
                return;
            }
            this.rqMantenimiento.estadoCivil = this.solicitudComponent.estadoCivil;
        }

        if (!this.estaVacio(this.datosComponent.registro.numeroempleados) && this.datosComponent.registro.numeroempleados === 0) {
            super.mostrarMensajeError('NÚMERO DE EMPLEADOS ACTUALES TIENE QUE SER MAYOR A CERO');
            return;
        }

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.essimulacion = false;

        // Permite grabar cambios en aprobar comite
        // if (this.tran === 120 && this.estaVacio(this.componentebpm.componenteprincipal.bpmresultadotarea)) {
        if (this.tran === 120 && this.estaVacio(this.tramiteDatosComponent.bpmresultadotarea)) {
            this.rqMantenimiento.ctransaccion = 119;
        } else {
            this.rqMantenimiento.ctransaccion = this.tran;
        }

        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }
        if (this.solicitudComponent.registro.cfrecuecia === 0) {
            this.rqMantenimiento.plazo = this.solicitudComponent.mcampos.plazo;
        }

        if (!this.solicitudComponent.validarCondiciones()) {
            return;
        }

        this.solicitudComponent.actualizarfvencimientoseg();

        super.addMantenimientoPorAlias(this.solicitudComponent.alias, this.solicitudComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.datosComponent.alias, this.datosComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.cuentasDebitoComponent.alias, this.cuentasDebitoComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.segurosComponent.alias, this.segurosComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.garantias.alias, this.garantias.getMantenimiento(6));
        // Para Tramite y documentos del tramite
        this.rqMantenimiento = this.tramiteDatosComponent.previoGrabarTramite(this.rqMantenimiento);
        //this.componentedocs = this.tramiteDatosComponent.getComponenteDocumentos();
        if (!this.tramiteDatosComponent.getValidarRequisitos(this.componentehijo, this.rqMantenimiento)) {
            return;
        }

        //Se aplica validacion de la transaccion de Cuentas débito
        const numeroRegistrosCuentas = this.cuentasDebitoComponent.lregistros.length;
        if (this.tran === 119 && (numeroRegistrosCuentas === 0 || numeroRegistrosCuentas < 0)) {
            this.mostrarMensajeError('DEBE INGRESAR AL MENOS UNA CUENTA DÉBITO');
            return;
        }

        if (this.datosGeneralesComponent.tieneApoderado) {
            if (this.estaVacio(this.datosGeneralesComponent.mcampos.npersona) || this.estaVacio(this.datosGeneralesComponent.datos.registro.cpersonaapoderado)) {
                this.mostrarMensajeError('INGRESE DATOS DEL APODERADO');
                return;
            }
        }

        super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validarPersonasRelacion(): boolean {
        let validaGarantia: boolean = true;
        this.rqMantenimiento.mdatos.tipoPersona = this.solicitudComponent.tipopersona;
        if (this.solicitudComponent.tipopersona === 'N') {
            let tipoGarantia = this.solicitudComponent.registro.clasegarantiacdetalle;
            let lpersonasRelacion = this.personasRelacionComponent.lregistros;
            if ((this.solicitudComponent.estadoCivil === 'C' || this.solicitudComponent.estadoCivil === 'U')) {
                if (this.solicitudComponent.separacionBienes) {
                    if (this.validaCodeudor(lpersonasRelacion) === '1') {
                        super.mostrarMensajeError('SE HA SELECCIONADO GARANTÍAS REALES Y/O FINANCIERAS, NO PUEDE SELECCIONAR UN CODEUDOR.');
                        validaGarantia = false;
                    }
                } else {
                    if (tipoGarantia === 'GT') {
                        if (this.validaCodeudor(lpersonasRelacion) === '0') {
                            super.mostrarMensajeError("HA SELECCIONADO GARANTIA PERSONAL DE UN TERCERO Y  GARANTÍAS REALES Y/O FINANCIERAS. POR FAVOR AGREGUE UN CODEUDOR");
                            validaGarantia = false;
                        }
                    }
                    if (tipoGarantia === 'GR' && lpersonasRelacion.length > 0) {
                        if (this.validaCodeudor(lpersonasRelacion) === '1') {
                            super.mostrarMensajeError('SE HA SELECCIONADO GARANTÍAS REALES Y/O FINANCIERAS, NO PUEDE SELECCIONAR UN CODEUDOR.');
                            validaGarantia = false;
                        }
                    }
                }
            }
            if (this.solicitudComponent.estadoCivil === 'S' || this.solicitudComponent.estadoCivil === 'D' || this.solicitudComponent.estadoCivil === 'V') {
                if (lpersonasRelacion.length > 0) {
                    if (this.validaCodeudor(lpersonasRelacion) === '1') {
                        super.mostrarMensajeError('SE HA SELECCIONADO GARANTÍAS REALES Y/O FINANCIERAS, NO PUEDE SELECCIONAR UN CODEUDOR.');
                        validaGarantia = false;
                    }
                }
            }
        }
        return validaGarantia;
    }
    validaCodeudor(lpersonasRelacion: any): string {
        let validaCodeudorPersonas = '0';
        for (let datosPersona of lpersonasRelacion) {
            /** Se valida si es codeudor  */
            if (datosPersona.crelacion === 1) {
                validaCodeudorPersonas = '1';
            }
        }
        return validaCodeudorPersonas;
    }

    validarPorGarantia(): boolean {
        let tipoGarantia = this.solicitudComponent.registro.clasegarantiacdetalle;
        let lpersonasRelacion = this.personasRelacionComponent.lregistros;
        if (tipoGarantia === 'GR' || tipoGarantia === 'GP') {
            if (this.validaCodeudor(lpersonasRelacion) === '1') {
                this.mostrarMensajeError('ESTE TIPO DE GARANTÍA NO PERMITE CODEUDOR');
                return false;
            }
        }
        return true;
    }

    registrarVerificacionListasNegrasGarantes(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 115;
        this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        // Cuando graba la lista colocar null en resulatdo BPM para que no muestre exito
        // this.componentebpm.componenteprincipal.bpmresultadotarea = null;
        this.tramiteDatosComponent.bpmresultadotarea = null;
        this.componentehijo.componenteprincipal.bpmresultadotarea = null;

        if (!this.estaVacio(this.mcampos.csolicitud)) {
            this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
        }

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);

        super.addMantenimientoPorAlias(this.personasRelacionComponent.alias, this.personasRelacionComponent.getMantenimiento(4));

        super.grabar();
    }

    validaGrabar() {
        return this.solicitudComponent.validaGrabar() && this.datosComponent.validaGrabar() &&
            this.cuentasDebitoComponent.validaGrabar() && this.personasRelacionComponent.validaGrabar() &&
            this.segurosComponent.validaGrabar() && this.garantias.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(resp.csolicitud)) {
            this.mcampos.csolicitud = resp.csolicitud;
            this.csolicitud = resp.csolicitud;
        }

        this.solicitudComponent.postCommit(resp, this.getDtoMantenimiento(this.solicitudComponent.alias));
        this.datosComponent.postCommit(resp, this.getDtoMantenimiento(this.datosComponent.alias));
        this.cuentasDebitoComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasDebitoComponent.alias));
        this.personasRelacionComponent.postCommit(resp, this.getDtoMantenimiento(this.personasRelacionComponent.alias));
        this.segurosComponent.postCommit(resp, this.getDtoMantenimiento(this.segurosComponent.alias));
        this.garantias.postCommit(resp, this.getDtoMantenimiento(this.garantias.alias));

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        if (resp.cod == 'OK') {
            this.enproceso = false;
            this.consultar();

            this.alertService.mostrarAlerta('TRANSACCIÓN REALIZADA CORRECTAMENTE', true);

            if (!this.estaVacio(resp.CalificacionScore)) {
                this.calificacionScore = resp.CalificacionScore;
                this.dataApi = this.calificacionScore.variables;
                this.resultado = this.calificacionScore.evaluacion;
                this.mostralscore = true;
                this.procesarDatos();

            }
        }
        this.tramiteDatosComponent.procesarPostCommit(resp);
    }


    /**Muestra lov de personas */
    mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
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
    }

    /**Muestra lov de Solicitudes */
    mostrarLovSolicitud(): void {
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovSolicitudes.mfiltros.cestatussolicitud = 'ING';
        if (this.tran === '100') {
            // completar estatus solicitud por transaccion.
        }
        this.lovSolicitudes.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovSolicitudes.consultar();
        this.lovSolicitudes.showDialog();

    }

    /**Retorno de lov de solicitudes. */
    fijarLovSolicitudSelec(reg: any): void {
        this.mcampos.csolicitud = reg.registro.csolicitud;
        this.csolicitud = reg.registro.csolicitud;
        this.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProd: any = { pk_cmodulo: 7 };
        const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
        consultaProd.cantidad = 100;
        this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitudComponent.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

        const mfiltrosTipoProd: any = { pk_cmodulo: 7 };
        const consultaTipoProd = super.crearConsulta('TcarProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
        consultaTipoProd.cantidad = 100;
        this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitudComponent.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

        const consultaTipoTamortizacion = super.crearConsulta('TcarTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
        consultaTipoTamortizacion.cantidad = 100;
        this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.solicitudComponent.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

        const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
        consultaBaseCalculo.cantidad = 100;
        this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.solicitudComponent.lbasecalculo, super.llenaListaCatalogo, 'pk');

        const mfiltrosClaseCred: any = { pk_ccatalogo: 207, activo: true };
        const consultaClaseCred = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosClaseCred, {});
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASECREDITO', consultaClaseCred, this.datosComponent.lclasecredito, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaEtnia = super.crearConsulta('TcarEtniaDestino', 'Y', 't.nombre', {}, {}, { pk: 'NO05' });
        consultaEtnia.cantidad = 50;
        this.addConsultaCatalogos('ETNIA', consultaEtnia, this.datosComponent.letnia, super.llenaListaCatalogo, 'pk');

        const consultaClaseGar = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 9380 });
        consultaClaseCred.cantidad = 50;
        this.addConsultaCatalogos('CLASEGARANTIA', consultaClaseGar, this.solicitudComponent.lclasegarantia, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosMotivosNegacion = this.tran === 455 && this.mod === 7 ? { pk_cdetalle: "='E'" } : { 'pk.cdetalle !=': "'E'" };
        const consultaMotivoNegacion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, mfiltrosMotivosNegacion, { pk_ccatalogo: 9418 });
        consultaMotivoNegacion.cantidad = 50;
        this.addConsultaCatalogos('MOTIVONEGACION', consultaMotivoNegacion, this.solicitudComponent.lmotivonegacion, super.llenaListaCatalogo, 'pk.cdetalle');

        if (this.mod === 7 && this.tran === 119) {
            const mFiltrosCobertura: any = {
                pk_cagencia: this.appService.dtoServicios.mradicacion.cagencia,
                pk_csucursal: this.appService.dtoServicios.mradicacion.csucursal,
                pk_ccompania: this.appService.dtoServicios.mradicacion.ccompania
            };
            const consultaProd = super.crearConsulta('TgenAgenciaCobertura', 'Y', '', mFiltrosCobertura, {});
            consultaProd.cantidad = 500;
            this.addConsultaCatalogos('COBERTURA', consultaProd, this.lagenciastotal, super.llenaListaCatalogo, 'pk');

            const consTranspSostenible = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9480 });
            consTranspSostenible.cantidad = 50;
            this.addConsultaCatalogos("CDETTRANSSOTENIBLE", consTranspSostenible, this.datosGeneralesComponent.ltranspSostenible, null, "pk.cdetalle");

            const consEficienciaEnergetica = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9481 });
            consEficienciaEnergetica.cantidad = 50;
            this.addConsultaCatalogos("CDETEENERGETICA", consEficienciaEnergetica, this.datosGeneralesComponent.leficienciaEnergetica, null, "pk.cdetalle");

            const consEconomiaCircular = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9482 });
            consEconomiaCircular.cantidad = 50;
            this.addConsultaCatalogos("CDETECIRCULAR", consEconomiaCircular, this.datosGeneralesComponent.leconomiaCircular, null, "pk.cdetalle");
        }

        this.ejecutarConsultaCatalogos();
    }

    public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        this.componentehijo.solicitudComponent.ltipoproductototal = pListaResp;
    }

    consultarCatalogosFrecuencias(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosFrec: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto, activo: true };
        const consultaFrec = super.crearConsulta('TcarProductoFrecuencias', 'Y', 't.pk.cfrecuecia', null, null, mfiltrosFrec);
        consultaFrec.addSubquery('TgenFrecuencia', 'nombre', 'nfrecuencia', 'i.pk = t.pk.cfrecuecia');
        consultaFrec.cantidad = 100;
        this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitudComponent.lfrecuenciainteres, super.llenaListaCatalogo, 'pk.cfrecuecia', this.componentehijo, true, 'mdatos.nfrecuencia');

        const mfiltrosDestino: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto };
        const consultaDestino = super.crearConsulta('TcarProductoDestinoFinan', 'Y', 't.pk.cdetalle', mfiltrosDestino, {});
        consultaDestino.addSubquery('TgenCatalogoDetalle', 'nombre', 'ndestinofin', 'i.pk.ccatalogo = 9366 and i.pk.cdetalle = t.pk.cdetalle');
        consultaDestino.cantidad = 50;
        this.addConsultaCatalogos('DESTINOFIN', consultaDestino, this.datosComponent.ldestinofinanciero, super.llenaListaCatalogo, 'pk.cdetalle', this.componentehijo, true, 'mdatos.ndestinofin');

        const mfiltrosDestinoFondos: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto };
        const consultaDestinoFondos = super.crearConsulta('TcarProductoDestinoFondos', 'Y', 't.nombre', mfiltrosDestinoFondos, {});
        consultaDestinoFondos.cantidad = 300;
        this.addConsultaCatalogos('DESTINOFONDOS', consultaDestinoFondos, this.datosComponent.ldestinofondos, super.llenaListaCatalogo, 'pk.cdestinofondos', this.componentehijo, true);

        const mfiltrosCargos: any = { pk_cmodulo: 7, pk_cproducto: this.solicitudComponent.registro.cproducto, pk_ctipoproducto: this.solicitudComponent.registro.ctipoproducto, activo: true };
        const consultaCargos = super.crearConsulta('TcarProductoCargosTabla', 'Y', 't.montodesde', null, null, mfiltrosCargos);
        consultaCargos.cantidad = 100;
        this.addConsultaCatalogos('CARGOS', consultaCargos, this.solicitudComponent.lcargosproducto, null, null, this.componentehijo, false, null);

        // false para que no vualva a ejecutar el metodo consultar
        this.ejecutarConsultaCatalogos({ autoconscatalogo: false, baseurl: environment.ZIMA_CORE_API });
    }


    postQueryCatalogos(resp: any) {

        if (resp.PRODUCTO && this.mod === 7 && (this.tran === 450 || this.tran === 452)) {
            this.personasVerificacionComponent.consultarCatalogos();
        }

        if (resp.CARGOS) {
            this.solicitudComponent.lcargosproducto = resp.CARGOS;
            this.solicitudComponent.calculaAhorroProgramadoMinimo();
        }
        if (resp.CLASEGARANTIA) {
            this.solicitudComponent.lclasegarantiaTotal = resp.CLASEGARANTIA;
        }

        if (resp.FRECUENCIAS) {
            this.solicitudComponent.lfrecuenciasproducto = resp.FRECUENCIAS;
            const cfrecuecia = this.solicitudComponent.registro.cfrecuecia;
            this.solicitudComponent.registro.cfrecuecia = null;
            setTimeout(() => {
                this.solicitudComponent.actualizaFechaInicioFinFrecuencia(cfrecuecia);
            }, 100);
        }
        if (resp.DESTINOFIN) {
            const laux = resp.DESTINOFIN;
            laux.sort((obj1, obj2) => obj1.mdatos.ndestinofin > obj1.mdatos.ndestinofin ? 1 : -1);
            // Inicializar directamente el arreglo
            this.datosComponent.ldestinofinanciero = [{ label: '...', value: null }];
            // Utilizar `map` y `push` para mantener claridad y rendimiento
            this.datosComponent.ldestinofinanciero.push(...laux.map(item => ({
                label: item.mdatos.ndestinofin,
                value: item.pk.cdetalle
            })));

            this.datosComponent.registro.destfinancierocdetalle = this.datosComponent.destfinancierocdetalle;

        }

        if (this.mod === 7 && this.tran === 119) {
            this.datosGeneralesComponent.postQueryCatalogos(resp);
        }

    }

    descargarReporteSolicitud(): void {
        if (this.estaVacio(this.mcampos.fingreso)) {
            this.mostrarMensajeError("FECHA DE INGRESO DE SOLICITUD REQUERIDA PARA GENERAR REPORTE");
            return;
        }
        let nivelCreacionSolicitud: string = '';
        if (this.mcampos.paramFechaSolicituNueva != undefined
            && this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
            && (this.mcampos.fingreso >= this.mcampos.paramFechaSolicituNueva && this.mcampos.fingreso < this.mcampos.paramFechaSolicitudNuevaActa48)) {
            nivelCreacionSolicitud = 'N2';
        } else if (this.mcampos.paramFechaSolicitudNuevaActa48 != undefined
            && this.mcampos.fingreso >= this.mcampos.paramFechaSolicitudNuevaActa48) {
            nivelCreacionSolicitud = 'N3';
        } else {
            nivelCreacionSolicitud = 'N1';
        }

        this.asignaReporteSolicitud(nivelCreacionSolicitud);

        if (this.csolicitud == undefined) {
            const msgs = [];
            msgs.push({ id: uuidv4(), severity: 'error', summary: "No existe el código de la solicitud." });
            this.appService.dtoServicios.mostrarMensaje(this.tabid, false, msgs);
        } else {
            this.solicitud.encerar();
            this.solicitud.nombreArchivo = 'SOLICITUD_' + this.csolicitud;
            // Agregar parametros
            this.solicitud.parametros.coperacion = '';
            this.solicitud.parametros.cpersona = this.solicitudComponent.registro.cpersona + '|long';
            this.solicitud.parametros.csolicitud = this.csolicitud + '|long';
            this.solicitud.generaReporteCore();
        }

    }

    public dialogoMotivosNegacionCredito(event: any) {

        if (this.tramiteDatosComponent.bpmresultadotarea != "N") return this.grabarEjecutarBpm(event); // Diferente a N procede a ejecutar

        if (event.resultado != true) return this.grabarEjecutarBpm(event); // False no graba

        this.mostrarMotivosNegacion = true;
    }

    public confirmarMotivo() {
        this.solicitudComponent.registro.motivonegacionccatalogo = 9418;
        this.grabarEjecutarBpm({ resultado: true });
        this.mostrarMotivosNegacion = false;
    }


    fijarPersonaVerificacion(event: any) {
        this.personasVerificacion = event;
    }


    obtenerTablaAmortizacion(event: any) {
        this.tablaAmortizacionComponent.postQuery({ TABLA: event, cod: "OK", msgusu: null });
    }

    actualizarRegistroAuxiliar(event: any) {
        if ('estado' in event) {
            if (this.estaVacio(event.estado) || event.estado === 'postQuery') {
                this.tramiteDatosComponent.actualizarListas(event);
                return;
            }

            if (this.estaVacio(event.registros)) {
                return;
            }

            this.tramiteDatosComponent.actualizarListas(event);
            let registro: any = event.registros;

            if (event.estado === 'actualizar' && registro.esnuevo) {
                this.tramiteDatosComponent.ejecutarMantenimientoTramiteRequisitos(registro, this.csolicitud, this.solicitudComponent);
            }

            if (event.estado === 'eliminar') {
                this.tramiteDatosComponent.ejecutarMantenimientoTramiteRequisitos(registro, this.csolicitud, this.solicitudComponent, true);
            }
        }
    }


    recargarPersonaRelacionRequisitos(event: any) {
        if (event != null && event.recargar) {
            this.personasRelacionComponent.consultar();
        }
    }

    asignaReporteSolicitud(nivel: any) {
        let nReporteJasper: string = '';
        switch (nivel) {
            case 'N3':
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    nReporteJasper = '7/solicitudcreditotres.jasper';
                } else {
                    nReporteJasper = '7/solicitudcreditojuridicotres.jasper';
                }
                this.solicitud.nombreReporteJasper = nReporteJasper;
                break;
            case 'N2':
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    nReporteJasper = '7/solicitudcreditodos.jasper';
                } else {
                    nReporteJasper = '7/solicitudcreditojuridicodos.jasper';
                }
                this.solicitud.nombreReporteJasper = nReporteJasper;
                break;
            default:
                if (this.solicitudComponent.registro.mdatos.tipodepersona === 'N') {
                    nReporteJasper = '7/solicitudcredito.jasper';
                } else {
                    nReporteJasper = '7/solicitudcreditojuridico.jasper';
                }
                this.solicitud.nombreReporteJasper = nReporteJasper;
                break;
        }
    }

}