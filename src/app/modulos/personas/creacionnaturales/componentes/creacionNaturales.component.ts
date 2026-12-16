import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaTrabajoComponent } from '../submodulos/trabajo/componentes/_personaTrabajo.component';
import { PersonaInfAdicionalComponent } from '../submodulos/infadicional/componentes/_personaInfAdicional.component';
import { PersonaRefBancariaComponent } from '../submodulos/refbancaria/componentes/_personaRefBancaria.component';
import { PersonaRefPersonalComponent } from '../submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { PersonaRefComercialComponent } from '../submodulos/refcomercial/componentes/_personaRefComercial.component';
import { PersonaComentarioComponent } from '../submodulos/comentario/componentes/_personaComentario.component';
import { LovRegCivilComponent } from '../../lov/regcivil/componentes/lov.regcivil.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { ConfirmationService } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesCabeceraComponent } from '../../../../util/shared/componentes/accionesCabecera.component';
import { PersonaBalanceComponent } from '../submodulos/balance/componentes/_personaBalance.component';
import { ValidacionListasNegrasComponent } from '@cima/util/shared/componentes/validacionListasNegras.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
    selector: 'app-creacion-naturales',
    templateUrl: 'creacionNaturales.html',
    standalone: true,
    providers: [ConfirmationService],
    imports: [SharedModule, LovPersonasComponent, PersonaRefBancariaComponent, PersonaRefComercialComponent, PersonaRefPersonalComponent, PersonaDireccionComponent,
        PersonaTrabajoComponent, PersonaInfAdicionalComponent, PersonaBalanceComponent, InformacionGeneralComponent, PersonaDetalleComponent, PersonaNaturalComponent,
        PersonaComentarioComponent, LovRegCivilComponent, DocsTransaccionModule, JasperModule, ConfirmDialogModule
    ],
})
export class CreacionNaturalesComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaTrabajoComponent, { static: true })
    personaTrabajoComponent: PersonaTrabajoComponent;

    @ViewChild(PersonaInfAdicionalComponent, { static: true })
    personaInfAdicionalComponent: PersonaInfAdicionalComponent;

    @ViewChild(PersonaBalanceComponent, { static: true })
    personaBalanceComponent: PersonaBalanceComponent;

    @ViewChild(PersonaRefBancariaComponent, { static: true })
    personaRefBancariaComponent: PersonaRefBancariaComponent;

    @ViewChild(PersonaRefPersonalComponent, { static: true })
    personaRefPersonalComponent: PersonaRefPersonalComponent;

    @ViewChild(PersonaRefComercialComponent, { static: true })
    personaRefComercialComponent: PersonaRefComercialComponent;

    @ViewChild(PersonaComentarioComponent, { static: true })
    personaComentarioComponent: PersonaComentarioComponent;

    @ViewChild(DocsTransaccionComponent, { static: false })
    docsportransaccion: DocsTransaccionComponent;

    @ViewChild(LovPersonasComponent, { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovRegCivilComponent, { static: true })
    private lovRegCivil: LovRegCivilComponent;

    @ViewChild('repregciv', { static: false })
    public repregciv: JasperComponent;

    @ViewChild(AccionesCabeceraComponent, { static: true })
    private accionCabezeraComponte: AccionesCabeceraComponent;

    @ViewChild(ValidacionListasNegrasComponent, { static: true })
    private validalistasnegras: ValidacionListasNegrasComponent;

    public listasnegras: any = [];

    public totalActualiza: any;

    public mostrarDialogoReporte = false;

    public codigoTratamientoDatos = 'ROLES_TRATAMIENTO_DATOS';

    public mostrarGrabar = true;
    public mostrarDatos = false;
    public escontratoactivofunc: boolean = false;
    public tieneOperaciones: boolean;
    public lrolmancriticos: any[] = [];

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService, public alertService: AlertService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
        this.personaInfAdicionalComponent.verificaValidacionForm = false;
        this.personaComentarioComponent.verificaValidacionForm = false;
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.cpersona)) {
                this.mcampos.cpersona = p.cpersona;
                this.mcampos.npersona = p.npersona;
                this.consultar();
            }
        });

        if (!this.estaVacio(this.docsportransaccion)) {
            this.componentedocs = this.docsportransaccion;
            this.componentedocs.cmodulodocs = 3;
            this.componentedocs.ctransacciondocs = 30;
        }

        this.consultarCatalogos();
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
        if (this.estaVacio(this.mcampos.cpersona)) {
            this.mostrarMensajeError('PERSONA REQUERIDA');
            return;
        }

        this.crearDtoConsulta();
        super.consultar();


    }

    consultarAnterior() {
    }

    consultarSiguiente() {
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);
        if (!this.mostrarDatos) {
            const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

            const conPersonaTrabajo = this.personaTrabajoComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaTrabajoComponent.alias, conPersonaTrabajo);

            const conPersonaAdicional = this.personaInfAdicionalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaInfAdicionalComponent.alias, conPersonaAdicional);

            const conPersonaBalance = this.personaBalanceComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaBalanceComponent.alias, conPersonaBalance);

            const conPersonaRefBancaria = this.personaRefBancariaComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefBancariaComponent.alias, conPersonaRefBancaria);

            const conPersonaRefPersonal = this.personaRefPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefPersonalComponent.alias, conPersonaRefPersonal);

            const conPersonaRefComercial = this.personaRefComercialComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefComercialComponent.alias, conPersonaRefComercial);

            const conPersonaCmentario = this.personaComentarioComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaComentarioComponent.alias, conPersonaCmentario);
        }



        this.crearConsultaTratamientoDatos();

    }

    private fijarFiltrosConsulta() {
        this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaTrabajoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaInfAdicionalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaBalanceComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefBancariaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefPersonalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefComercialComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaComentarioComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

        this.personaNaturalComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.personaTrabajoComponent.fijarFiltrosConsulta();
        this.personaInfAdicionalComponent.fijarFiltrosConsulta();
        this.personaBalanceComponent.fijarFiltrosConsulta();
        this.personaRefBancariaComponent.fijarFiltrosConsulta();
        this.personaRefPersonalComponent.fijarFiltrosConsulta();
        this.personaRefComercialComponent.fijarFiltrosConsulta();
        this.personaComentarioComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaDireccionComponent.validaFiltrosRequeridos() && this.personaTrabajoComponent.validaFiltrosRequeridos()
            && this.personaInfAdicionalComponent.validaFiltrosRequeridos() && this.personaBalanceComponent.validaFiltrosRequeridos()
            && this.personaRefBancariaComponent.validaFiltrosRequeridos() && this.personaRefPersonalComponent.validaFiltrosRequeridos()
            && this.personaRefComercialComponent.validaFiltrosRequeridos() && this.personaComentarioComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaNaturalComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.personaTrabajoComponent.postQuery(resp);
        this.personaInfAdicionalComponent.postQuery(resp);
        this.personaBalanceComponent.postQuery(resp);
        this.personaRefBancariaComponent.postQuery(resp);
        this.personaRefPersonalComponent.postQuery(resp);
        this.personaRefComercialComponent.postQuery(resp);
        this.personaComentarioComponent.postQuery(resp);
        if (resp.cod === 'OK' && this.informacionGeneralComponent.mostrareditar === false) {
            this.informacionGeneralComponent.mostrareditar = true;
        }

        if (this.mod === 3 && (this.tran === 8 || this.tran === 9)) {
            this.esMenorEdad(this.personaNaturalComponent.validadEdad);
        }
        if (this.mod === 3 && this.tran === 70) {
            this.esMayorEdad(this.calcularEdad());
        }
        this.informacionGeneralComponent.cargacomponente = true;
        this.tieneOperaciones = this.informacionGeneralComponent?.tieneOperaciones;
    }


    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.escontratoactivofunc && this.tran != 1001 && this.tran !== 70) {
            return this.mostrarMensajeError("LA PERSONA ES FUNCIONARIO, REALICE EL PROCESO CORRESPONDIENTE");
        }

        if (this.mod === 3 && (this.tran === 8 || this.tran === 1 || this.tran === 9 || this.tran === 70)) {
            let tipoidentificacion = this.informacionGeneralComponent.detalle.registro.tipoidentificacdetalle;
            let nacionalidadseleccionada = this.informacionGeneralComponent.natural.registro.cnacionalidad;
            if (nacionalidadseleccionada === 'ECU' && tipoidentificacion !== 'C') {
                return this.mostrarMensajeError("TIPO DE IDENTIFICACIÓN NO VÁLIDO PARA ESTA NACIONALIDAD");
            }
        }

        var trimIdentificacion = this.personaDetalleComponent.registro.identificacion.replace(/\s/g, "");
        if (trimIdentificacion.length < 5) {
            return this.mostrarMensajeError("LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES");
        }

        this.limpiarMensajes();
        if (!this.personaBalanceComponent.validarBalance()) {
            return;
        }

        if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
            this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
        }

        if (!this.validarEmail(this.personaDetalleComponent.registro.email)) {
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        //Validar indicios
        if (!this.personaDireccionComponent.validarIndicioDireccionExtranjera()) {
            this.mostrarMensajeError('LA PERSONA REGISTRA UNA DIRECCIÓN EN EL EXTERIOR. DEBE SELECCIONAR EL INDICIO FATCA O CRS CORRESPONDIENTE.');
            return;
        }

        if (!this.informacionGeneralComponent.validarIndiciosSeleccionados()) {
            return;
        }

        if (!this.personaDireccionComponent.validarDireccionesIndiciosFatcaCrs(this.informacionGeneralComponent.validarDetalleIndicioFACTA(), this.informacionGeneralComponent.validarDetalleIndicioCRS(), this.personaDetalleComponent.registro.codigotin)) {
            return;
        }


        if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
            return;
        }

        if (!this.personaDireccionComponent.validarNegocioPrincipal()) {
            return;
        }

        const edad = this.personaNaturalComponent.obtenerEdadCliente();
        if ((this.tran == 1 || this.tran == 9)) {
            if (edad == null || edad == -1) {
                this.mostrarMensajeError("LA FECHA DE NACIMIENTO NO ES VALIDA");
                return;
            }

            if (this.esMayorEdadTrabajo(edad) && this.personaTrabajoComponent.noTieneRegistrosDeTrabajo()) {
                return;
            }
        }

        if (!this.estaVacio(this.personaInfAdicionalComponent.registro.tiempoviviendaactual) &&
            !this.personaDireccionComponent.validarAnio(this.personaInfAdicionalComponent.registro.tiempoviviendaactual)) {
            this.mostrarMensajeError("INGRESE UN AÑO DE RESIDENCIA VÁLIDO");
            return;
        }

        this.limpiarComillasMantenimiento();

        this.personaDetalleComponent.registro.segmentopersonaccatalogo = 16;
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaTrabajoComponent.alias, this.personaTrabajoComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.personaInfAdicionalComponent.alias, this.personaInfAdicionalComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.personaBalanceComponent.alias, this.personaBalanceComponent.getMantenimiento(6));
        super.addMantenimientoPorAlias(this.personaRefBancariaComponent.alias, this.personaRefBancariaComponent.getMantenimiento(7));
        super.addMantenimientoPorAlias(this.personaRefPersonalComponent.alias, this.personaRefPersonalComponent.getMantenimiento(8));
        super.addMantenimientoPorAlias(this.personaRefComercialComponent.alias, this.personaRefComercialComponent.getMantenimiento(9));
        super.addMantenimientoPorAlias(this.personaComentarioComponent.alias, this.personaComentarioComponent.getMantenimiento(10));

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;
        this.rqMantenimiento.cpersona = this.personaDetalleComponent.registro.pk.cpersona;

        if (this.validarNacionalidad()) {
            this.rqMantenimiento.numerosegurosocial = this.estaVacio(this.personaDetalleComponent.registro.codigotin) ? null : this.personaDetalleComponent.registro.codigotin;
        }

        //Madamos la ruta para los documentos
        this.rqMantenimiento.mdatos.rutas = this.inicializarRutas();

        // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    validarEmail(email) {
        if (email != null) {
            if (email !== "") {
                const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                if (!re.test(String(email).toLowerCase())) {
                    this.mostrarMensajeError("EL EMAIL NO TIENE FORMATO CORRECTO");
                    return false;
                };
            }
        }
        return (true);
    };

    validarActivosPasivos() {
        return this.personaBalanceComponent.validarBalance();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaDireccionComponent.validaGrabar() && this.personaTrabajoComponent.validaGrabar() &&
            this.personaInfAdicionalComponent.validaGrabar() && this.personaBalanceComponent.validaGrabar() &&
            this.personaRefBancariaComponent.validaGrabar() && this.personaRefPersonalComponent.validaGrabar()
            && this.personaRefComercialComponent.validaGrabar() && this.personaComentarioComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.cmodulo) && (this.rqMantenimiento.cmodulo == 3 && this.rqMantenimiento.ctransaccion == 13)) {
            // si fue mantenimiento por metodo registrarVerificacionListasNegras no hacer postcommit
            this.mostrarMensajeInfo('PARA PODER GUARDAR LA PERSONA PRIMERO SE DEBE APROBAR LA SOLICITUD QUE ACABA DE ENVIAR');
        } else {
            this.personaNaturalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
            this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
            this.personaDireccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
            this.personaTrabajoComponent.postCommit(resp, this.getDtoMantenimiento(this.personaTrabajoComponent.alias));
            this.personaInfAdicionalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaInfAdicionalComponent.alias));
            this.personaBalanceComponent.postCommit(resp, this.getDtoMantenimiento(this.personaBalanceComponent.alias));
            this.personaRefBancariaComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefBancariaComponent.alias));
            this.personaRefPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefPersonalComponent.alias));
            this.personaRefComercialComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefComercialComponent.alias));
            this.personaComentarioComponent.postCommit(resp, this.getDtoMantenimiento(this.personaComentarioComponent.alias));
        }

        this.listasnegras = [];
        if (!this.estaVacio(resp.LISTASNEGRAS)) {
            this.listasnegras = resp.LISTASNEGRAS;
            this.validalistasnegras.validarlistas(resp);
        }

        this.informacionGeneralComponent.rqConsulta.capturafinicio = this.fechaToStringFull(new Date());

        this.informacionGeneralComponent.descargarReporteActDatosNaturales();
        this.informacionGeneralComponent.ocultaRepActualizacion = true;

        // Cauando se envia a guardar solicitud listas negras se cambia el modulo transaccion por la 3-13, poer eso siempre que se graba la persona se coloca
        // nuevamente el modulo transaccion inicial
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
        if (!this.estaVacio(resp.alertacliente)) {
            if (!this.estaVacio(resp.SSN)) {
                if (resp.SSN.isValid) {
                    resp.alertacliente.push('EL CÓDIGO TIN ES VÁLIDO');
                } else {
                    resp.alertacliente.push('EL CÓDIGO TIN NO ES VÁLIDO');
                }
            }

            setTimeout(() => {
                this.confirmationService.confirm({
                    header: 'Alertas del cliente',
                    message: this.construirComentarios(resp.alertacliente),
                    acceptVisible: false,
                    rejectLabel: 'Cerrar'
                });
            }, 800);
        }
    }

    construirComentarios(lcomentarios) {
        if (this.estaVacio(lcomentarios)) {
            return '';
        }
        return lcomentarios.join('\n');
    }

    registrarVerificacionListasNegras(event: any): void {
        this.lmantenimiento = [];

        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 3;
        this.rqMantenimiento.ctransaccion = 13;
        this.rqMantenimiento.identi = this.mcampos.cpersona;

        this.validalistasnegras.cargarMantenimiento(event, this.rqMantenimiento);

        // Enviar solo como datos para poder registrar la solicitud de listas negras, se eliminan al registrar la lista negra paraque no grabe
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));

        super.grabar();
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.rqConsulta.validarcamposfatca = true;
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        if (this.tran === 6) {
            this.lovPersonas.mfiltrosesp.csocio = 'is not null';
        }
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.informacionGeneralComponent.cargacomponente = false;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.fnacimiento = reg.registro.fnacimiento;
            this.personaDireccionComponent.tipoPersona = reg.registro.tp;
            // Consulta los negocios de la persona.
            this.personaBalanceComponent.mcampos.cpersona = this.mcampos.cpersona;
            this.personaBalanceComponent.consultarCatalogos();

            if (this.mod === 3 && (this.tran === 8 || this.tran === 9)) {
                this.esMenorEdad(this.calcularEdad());
            }
            if (this.mod === 3 && this.tran === 70) {
                this.esMayorEdad(this.calcularEdad());
            }
            if (!this.mostrarDatos) {
                this.consultar();
            }
            if (this.mod === 3 && (this.tran === 8 || this.tran === 9 || this.tran === 70)) {
                if (!this.verificarRolManCritico()) {
                    this.informacionGeneralComponent.validaPersonaPoseeProductos(this.mcampos.cpersona);
                }
            }
            this.escontratoactivofunc = reg.registro.escontratoactivofunc;
            if (!this.estaVacio(reg.registro.escontratoactivofunc)) {
                this.informacionGeneralComponent.eventoBotonEditar(!reg.registro.escontratoactivofunc);
            }
            if (reg.registro.escontratoactivofunc && this.tran != 1001 && this.tran !== 70) {
                this.mostrarGrabar = false;
                return this.mostrarMensajeError("LA PERSONA ES FUNCIONARIO, REALICE EL PROCESO CORRESPONDIENTE");
            } else {
                this.mostrarGrabar = true;
            }

            if (this.mod === 3 && (this.tran === 8 || this.tran === 9)) {
                if (reg.registro.inconsistenciafatcacrs) {
                    this.informacionGeneralComponent.inconsistenciafatcacrs = reg.registro.inconsistenciafatcacrs;
                    this.informacionGeneralComponent.mcampos.indiciocdetalle = reg.registro.indiciocdetalleoriginal;
                    this.informacionGeneralComponent.mcampos.tienecodigotin = reg.registro.tienecodigotinoriginal;
                    this.informacionGeneralComponent.mcampos.cestatustin = reg.registro.cestatustinoriginal;
                    this.informacionGeneralComponent.mcampos.codigotin = reg.registro.codigotinoriginal;
                    this.informacionGeneralComponent.mcampos.alternativacodtincdetalle = reg.registro.alternativacodtincdetalleoriginal;
                } else {
                    this.informacionGeneralComponent.inconsistenciafatcacrs = false;
                    this.informacionGeneralComponent.mcampos.indiciocdetalle = null;
                    this.informacionGeneralComponent.mcampos.tienecodigotin = null;
                    this.informacionGeneralComponent.mcampos.cestatustin = null;
                    this.informacionGeneralComponent.mcampos.codigotin = null;
                    this.informacionGeneralComponent.mcampos.alternativacodtincdetalle = null;
                }
            }
        }
    }

    mostrarLovRegCivil(): void {
        this.lovRegCivil.showDialog();
    }

    fijarLovRegCivil(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro = reg.registro;
            let datosRegistroCivil = reg.registro;
            this.mostrarDialogoReporte = true;
            this.informacionGeneralComponent.accionesEditar.habilitarEdicion();
            this.llenaInformacionRegistro(datosRegistroCivil);
        }
    }

    llenaInformacionRegistro(datosRegistroCivil) {
        this.personaDetalleComponent.registro.identificacion = datosRegistroCivil.nui;
        this.personaDetalleComponent.registro.tipoidentificacdetalle = 'C';

        this.personaNaturalComponent.registro.apellidopaterno = datosRegistroCivil.primerapellido;
        this.personaNaturalComponent.registro.apellidomaterno = datosRegistroCivil.segundoapellido;
        this.personaNaturalComponent.registro.primernombre = datosRegistroCivil.primernombre;
        this.personaNaturalComponent.registro.segundonombre = datosRegistroCivil.segundonombre;

        this.personaNaturalComponent.registro.genero = datosRegistroCivil.genero;
        this.personaNaturalComponent.registro.cnacionalidad = datosRegistroCivil.cnacionalidad;
        this.personaNaturalComponent.registro.mdatos.nnacionalidad = datosRegistroCivil.nnacionalidad;
        this.personaNaturalComponent.registro.estadocivilcdetalle = datosRegistroCivil.cestadocivil;
        this.personaNaturalComponent.registro.condicionciudadano = datosRegistroCivil.condicionCedulado;
        this.personaNaturalComponent.registro.fnacimiento = this.integerToDate(datosRegistroCivil.fechaNacimiento);
        this.personaNaturalComponent.registro.fexpedicionidentificacion = this.integerToDate(datosRegistroCivil.fechaCedulacion);
        this.personaNaturalComponent.registro.fdefuncion = this.integerToDate(datosRegistroCivil.fechaInscripcionDefuncion);
        this.personaNaturalComponent.registro.codigodactilar = (datosRegistroCivil.individualDactilar == "" || datosRegistroCivil.individualDactilar == null) ? this.lovRegCivil.mcampos.cdactilar : datosRegistroCivil.individualDactilar;
        this.personaNaturalComponent.registro.lugarnacimiento = datosRegistroCivil.lugarNacimiento;
        this.personaNaturalComponent.registro.nivelestudioscdetalle = datosRegistroCivil.nivelestudioscdetalle;
        this.personaNaturalComponent.registro.profesioncdetalle = datosRegistroCivil.profesioncdetalle;
        this.personaNaturalComponent.registro.mdatos.nprofesionregcivil = datosRegistroCivil.nprofesion;
        this.personaNaturalComponent.registro.fconsultaregcivil = this.fechaactual;
        this.personaNaturalComponent.registro.conyuge = datosRegistroCivil.conyuge;

        if (!this.estaVacio(datosRegistroCivil.conyuge)) {
            this.informacionGeneralComponent.conyugeRegCvil = true;
        }

        if (!this.estaVacio(datosRegistroCivil.strFotografia)) {
            this.docsportransaccion.actualizaCargarArchivo("foto.png", datosRegistroCivil.strFotografia, "per:foto");
        }

        if (!this.estaVacio(datosRegistroCivil.strFirma)) {
            this.docsportransaccion.actualizaCargarArchivo("firma.png", datosRegistroCivil.strFirma, "per:firma");
        }

        this.personaNaturalComponent.calcularEdad();

        this.mcampos.esListaNegra = datosRegistroCivil.listaControl
        this.mcampos.esSentenciados = datosRegistroCivil.sentenciados
        this.mcampos.esHomonimos = datosRegistroCivil.homonimos
        this.mcampos.esEmpresaFantasma = datosRegistroCivil.empresaFantasma
        this.mcampos.esPerps = datosRegistroCivil.perps
        this.mcampos.esPerpsind = datosRegistroCivil.perpsind
        this.mcampos.esCoactivos = datosRegistroCivil.coactivas
        this.mcampos.esReportados = datosRegistroCivil.reportados
        this.mcampos.esonu = datosRegistroCivil.onu
        this.mcampos.esofac = datosRegistroCivil.ofac
        this.mcampos.esgafi = datosRegistroCivil.gafi
        this.mcampos.esparaisofiscal = datosRegistroCivil.paraisofiscal;

        this.mcampos.cargopeps = datosRegistroCivil.cargopeps;
        this.mcampos.entidadpeps = datosRegistroCivil.entidadpeps;
        this.mcampos.cargopepsind = datosRegistroCivil.cargopepsind;
        this.mcampos.entidadpepsind = datosRegistroCivil.entidadpepsind;
    }

    descargarReporteRegistroCivil(): void {
        this.repregciv.nombreReporteJasper = '3/repregistrocivil.jasper';
        this.repregciv.nombreArchivo = 'REP_REGISTRO_CIVIL_' + this.registro.nui;
        // Agregar parametros
        this.repregciv.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.repregciv.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        //
        this.repregciv.parametros.idUsuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.repregciv.parametros.foto = this.registro.strFotografia;
        this.repregciv.parametros.firma = this.registro.strFirma;
        this.repregciv.parametros.numPlantilla = this.registro.numPlantilla;
        this.repregciv.parametros.userActualizacion = this.registro.userActualizacion;
        this.repregciv.parametros.fechaActualizacion = this.registro.fechaActualizacion;
        this.repregciv.parametros.listaControl = this.registro.listaControl;
        this.repregciv.parametros.tieneVinculado = this.registro.tieneVinculado;
        this.repregciv.parametros.identificacion = this.registro.nui;

        this.repregciv.parametros.nombreCompleto = this.registro.nombre;
        this.repregciv.parametros.condicionCedulado = this.registro.condicionCedulado;
        this.repregciv.parametros.lugarNacimiento = this.registro.lugarNacimiento;
        this.repregciv.parametros.fechaNacimiento = this.registro.fechaNacimientoOrig;
        this.repregciv.parametros.nacionalidad = this.registro.nacionalidad;
        this.repregciv.parametros.sexo = this.registro.generoOrig;
        this.repregciv.parametros.instruccion = this.registro.nivelestudioscdetalleOrig;
        this.repregciv.parametros.profesion = this.registro.profesioncdetalleOrig;

        this.repregciv.parametros.estadoCivil = this.registro.cestadocivilOrig;
        this.repregciv.parametros.conyugue = this.registro.conyuge;
        this.repregciv.parametros.fechaMatrimonio = this.registro.fechaMatrimonio;
        this.repregciv.parametros.nombrePadre = this.registro.nombrePadre;
        this.repregciv.parametros.nombreMadre = this.registro.nombreMadre;
        this.repregciv.parametros.fechaExpedicion = this.registro.fechaCedulacionOrig;

        this.repregciv.parametros.sentenciado = this.mcampos.esSentenciados;
        this.repregciv.parametros.homonimo = this.mcampos.esHomonimos;
        this.repregciv.parametros.emprFantasma = this.mcampos.esEmpresaFantasma;
        this.repregciv.parametros.perps = this.mcampos.esPerps;
        this.repregciv.parametros.perpsind = this.mcampos.esPerpsind;
        this.repregciv.parametros.coactivos = this.mcampos.esCoactivos;
        this.repregciv.parametros.reportados = this.mcampos.esReportados;
        this.repregciv.parametros.onu = this.mcampos.esonu;
        this.repregciv.parametros.ofac = this.mcampos.esofac;
        this.repregciv.parametros.gafi = this.mcampos.esgafi;
        this.repregciv.parametros.paraisofiscal = this.mcampos.esparaisofiscal;

        this.repregciv.parametros.cargopeps = this.mcampos.cargopeps;
        this.repregciv.parametros.entidadpeps = this.mcampos.entidadpeps;
        this.repregciv.parametros.cargopepsind = this.mcampos.cargopepsind;
        this.repregciv.parametros.entidadpepsind = this.mcampos.entidadpepsind;

        this.repregciv.generaReporteCore();
    }

    actualizarPatrimonio(event: any) {
        this.totalActualiza = event;
    }
    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const conTipActividad = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 15 }, { pk_cdetalle: 'not in(\'R\')' }, {});
        conTipActividad.cantidad = 10;
        this.addConsultaCatalogos('TIPACTIV', conTipActividad, this.personaDetalleComponent.ltipoactividad, super.llenaListaCatalogo, 'pk.cdetalle');

        const conTipIdentificaicon = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 7 }, { pk_cdetalle: 'not in(\'R\')' }, {});
        conTipIdentificaicon.cantidad = 10;
        this.addConsultaCatalogos('TIPOIDENT', conTipIdentificaicon, this.personaDetalleComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consSegmento = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 16 }, {}, { clegal: 'MAN' });
        consSegmento.cantidad = 50;
        this.addConsultaCatalogos('SEGMENTO', consSegmento, this.personaDetalleComponent.lsegmento, super.llenaListaCatalogo, 'pk.cdetalle');

        const consFunEst = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 17 }, {});
        consFunEst.cantidad = 50;
        this.addConsultaCatalogos('FUNEST', consFunEst, this.personaDetalleComponent.lfuncionestatal, super.llenaListaCatalogo, 'pk.cdetalle');

        const consZona = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 18 }, {});
        consZona.cantidad = 50;
        this.addConsultaCatalogos('ZOMA', consZona, this.personaDetalleComponent.lzona, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 216 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('PROFESION', consultaProf, this.personaNaturalComponent.lprofesion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 60 }, {});
        consultaEtnia.cantidad = 50;
        this.addConsultaCatalogos('ETNIA', consultaEtnia, this.personaNaturalComponent.letnia, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaOrgIng = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 217 }, {});
        consultaOrgIng.cantidad = 100;
        this.addConsultaCatalogos('ORGINGRESOS', consultaOrgIng, this.personaInfAdicionalComponent.lorgingresos, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaInsFin = super.crearConsulta('TcajBanco', 'Y', 't.nombre', {}, {}, {});
        consultaInsFin.cantidad = 500;
        this.addConsultaCatalogos('INSFINAN', consultaInsFin, this.personaRefBancariaComponent.linstfinanciera, super.llenaListaCatalogo, 'pk');

        const consultaTipoCuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 14 }, {});
        consultaTipoCuenta.cantidad = 20;
        this.addConsultaCatalogos('TIPCUENTA', consultaTipoCuenta, this.personaRefBancariaComponent.ltipocuenta, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaCargos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 11 }, {});
        consultaCargos.cantidad = 100;
        this.addConsultaCatalogos('CARGO', consultaCargos, this.personaTrabajoComponent.lcargo, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaTipoContrato = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 12 }, {});
        consultaTipoContrato.cantidad = 100;
        this.addConsultaCatalogos('TIPCONTRATO', consultaTipoContrato, this.personaTrabajoComponent.ltipocontrato, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaVincFam = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('VINFAMILIAR', consultaVincFam, this.personaRefPersonalComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const conCodCom = super.crearConsulta('TperCodigosComentario', 'Y', 't.comentario', {}, {});
        conCodCom.cantidad = 200;
        this.addConsultaCatalogos('CODCOMENTARIO', conCodCom, this.personaComentarioComponent.lcodigoscomentario, super.llenaListaCatalogo, 'pk', this.componentehijo, true, 'comentario');

        const consultaTipoReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 70 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('RELIGION', consultaTipoReligion, this.personaNaturalComponent.lreligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaComparteReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 71 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('COMPARTERELIGION', consultaComparteReligion, this.personaNaturalComponent.lcompartereligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrespParametros = {
            "pk_codigo": "in ('MAYOR_EDAD','ROL_CRITICO_PERSONAS')"
        };

        const consultaEdad = super.crearConsulta('TgenParametros', 'Y', 't.nombre', null, mfiltrespParametros);
        this.addConsultaCatalogos('TGENPARAMETROS', consultaEdad, null, null);

        const consultaIndiciosFacta = super.crearConsulta('TperEstatusIndiciosFatca', 'Y', 't.nombre', { pk_tipodepersona: 'N', activo: true }, null, null);
        consultaIndiciosFacta.cantidad = 20;
        this.addConsultaCatalogos('ESTATUSINDICIOSFATCA', consultaIndiciosFacta, this.personaDetalleComponent.lestatusfacta, super.llenaListaCatalogo, 'pk.cestatustin');

        const consultaTipoTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 61 }, {});
        consultaTipoTrabajo.cantidad = 100;
        this.addConsultaCatalogos('TIPOTRABAJO', consultaTipoTrabajo, this.personaTrabajoComponent.ltipotrabajo, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaTipoSectorTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 62 }, {});
        consultaTipoSectorTrabajo.cantidad = 100;
        this.addConsultaCatalogos('TIPOSECTORTRABAJO', consultaTipoSectorTrabajo, this.personaTrabajoComponent.ltiposectortrabajo, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaTipoOcupacionTrabajo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 63 }, {});
        consultaTipoOcupacionTrabajo.cantidad = 100;
        this.addConsultaCatalogos('TIPOOCUPACIONTRABAJO', consultaTipoOcupacionTrabajo, this.personaTrabajoComponent.ltipoocupacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaAlternativaTin = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 21 }, {});
        consultaAlternativaTin.cantidad = 1000;
        this.addConsultaCatalogos('ALTERNATIVATIN', consultaAlternativaTin, this.personaDetalleComponent.lalternativatin, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaIndicios = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 22 }, {});
        consultaIndicios.cantidad = 1000;
        this.addConsultaCatalogos('INDICIOS', consultaIndicios, this.personaDetalleComponent.lindicios, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        // this.componentedocs.valoridrelacionado = this.registro.pk.cpersona;
        if (!this.estaVacio(this.componentedocs)) {
            this.componentedocs.consultarDocumentos();
        }

        let lparams = resp.TGENPARAMETROS;
        if (lparams) {
            lparams.forEach(item => {
                if (item.pk.codigo === "MAYOR_EDAD") {
                    this.personaNaturalComponent.jsonEdad = item;
                }

                if (item.pk.codigo === "ROL_CRITICO_PERSONAS") {
                    this.lrolmancriticos = item.texto.split(',');
                }
            });
        }
    }

    crearConsultaTratamientoDatos() {
        const conPersonaTratamientoDatos = super.crearConsulta('TperTratamientoDatos', 'Y', 't.pk.cpersona', { "pk_cpersona": this.mcampos.cpersona, "pk_ccompania": this.appService.dtoServicios.mradicacion.ccompania }, this.mfiltrosesp);
        this.addConsultaPorAlias("TPERTRAMIENTODATOS", conPersonaTratamientoDatos);

        const mfiltroparametrosTratamientoDatos = {};
        mfiltroparametrosTratamientoDatos['pk.codigo'] = this.codigoTratamientoDatos;
        const consultaParamTratamientoDatos = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametrosTratamientoDatos, null);
        this.addConsultaPorAlias('ROLESPERMITIDOSTRATAMIENTODATOS', consultaParamTratamientoDatos);
    }
    //metodo para validar si el socio es menor de edad
    esMenorEdad(edad) {
        if (edad < this.personaNaturalComponent.jsonEdad.numero) {
            this.informacionGeneralComponent.mostrareditar = false;
            this.accionCabezeraComponte.deshabilitarBotonGrabar = true;
            this.mostrarDatos = true;
            this.mostrarMensajeError('El socio/Cliente es menor de edad, solicite la información al área de Operaciones')
        } else {
            this.accionCabezeraComponte.deshabilitarBotonGrabar = false;
            this.informacionGeneralComponent.mostrareditar = true;
            this.mostrarDatos = false;
        }
    }
    esMayorEdad(edad) {
        if (edad >= this.personaNaturalComponent.jsonEdad.numero) {
            this.informacionGeneralComponent.mostrareditar = false;
            this.accionCabezeraComponte.deshabilitarBotonGrabar = true;
            this.mostrarDatos = true;
            this.mostrarMensajeError('El socio/Cliente es mayor de edad, esta transacción es solo para menores de edad')
        } else {
            this.accionCabezeraComponte.deshabilitarBotonGrabar = false;
            this.informacionGeneralComponent.mostrareditar = true;
            this.mostrarDatos = false;
        }
    }
    calcularEdad() {
        let edad: any;
        if (this.mcampos.fnacimiento) {
            let fnacimiento = this.mcampos.fnacimiento;
            if (typeof fnacimiento === 'string') {
                fnacimiento = new Date(fnacimiento)
            }
            if (fnacimiento > new Date()) {
                this.mostrarMensajeError("LA FECHA DE NACIMIENTO NO PUEDE SER MAYOR QUE LA FECHA ACTUAL");
                edad = '';
            } else {
                const timeDiff = Math.abs(Date.now() - fnacimiento);
                edad = (timeDiff / (1000 * 3600 * 24)) / 365;
                edad = Number(edad.toFixed(2));

            }
            return edad;
        }
    }

    limpiarComillasMantenimiento() {
        //persona natural (observacion)
        if (this.personaNaturalComponent.registro.observaciones !== null && this.personaNaturalComponent.registro.observaciones !== undefined)
            this.personaNaturalComponent.registro.observaciones = this.personaNaturalComponent.registro.observaciones.replace(/"/g, '\\"');
        if (this.personaDireccionComponent.registro.direccion !== null && this.personaDireccionComponent.registro.direccion !== undefined)
            this.personaDireccionComponent.registro.direccion = this.personaDireccionComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaDireccionComponent.registro.referencia !== null && this.personaDireccionComponent.registro.referencia !== undefined)
            this.personaDireccionComponent.registro.referencia = this.personaDireccionComponent.registro.referencia.replace(/"/g, '\\"');
        if (this.personaBalanceComponent.registro.descripcion !== null && this.personaBalanceComponent.registro.descripcion !== undefined)
            this.personaBalanceComponent.registro.descripcion = this.personaBalanceComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaRefBancariaComponent.registro.descripcion !== null && this.personaRefBancariaComponent.registro.descripcion !== undefined)
            this.personaRefBancariaComponent.registro.descripcion = this.personaRefBancariaComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaRefPersonalComponent.registro.direccion !== null && this.personaRefPersonalComponent.registro.direccion !== undefined)
            this.personaRefPersonalComponent.registro.direccion = this.personaRefPersonalComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaRefPersonalComponent.registro.descripcion !== null && this.personaRefPersonalComponent.registro.descripcion !== undefined)
            this.personaRefPersonalComponent.registro.descripcion = this.personaRefPersonalComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaRefComercialComponent.registro.direccion !== null && this.personaRefComercialComponent.registro.direccion !== undefined)
            this.personaRefComercialComponent.registro.direccion = this.personaRefComercialComponent.registro.direccion.replace(/"/g, '\\"');
        if (this.personaRefComercialComponent.registro.descripcion !== null && this.personaRefComercialComponent.registro.descripcion !== undefined)
            this.personaRefComercialComponent.registro.descripcion = this.personaRefComercialComponent.registro.descripcion.replace(/"/g, '\\"');
        if (this.personaComentarioComponent.registro.comentario !== null && this.personaComentarioComponent.registro.comentario !== undefined)
            this.personaComentarioComponent.registro.comentario = this.personaComentarioComponent.registro.comentario.replace(/"/g, '\\"');

    }

    //Agregamos las rutas para los documentos, como recien se crea la persona, en esta transaccion se encvian los datos de la persona
    //menos el cpersona, a menos que ya este en un mantenimientos
    inicializarRutas() {
        const cpersona = this.personaDetalleComponent.registro.pk.cpersona;
        return {
            anio: String(this.anioactual),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            identificacion: String(this.personaDetalleComponent.registro.identificacion),
            cpersona: cpersona != null ? String(cpersona) : null,
        };
    }

    esMayorEdadTrabajo(edad: any): boolean {
        return edad >= this.personaNaturalComponent.jsonEdad.numero;
    }

    validarNacionalidad(): boolean {
        if (!this.estaVacio(this.personaNaturalComponent.registro.cnacionalidad) && this.personaNaturalComponent.registro.cnacionalidad === 'USA') {
            return true;
        }
        if (!this.estaVacio(this.personaNaturalComponent.registro.cnacionalidadadicional) && this.personaNaturalComponent.registro.cnacionalidadadicional === 'USA') {
            return true;
        }
        if (!this.estaVacio(this.personaNaturalComponent.registro.cpaisnacimiento) && this.personaNaturalComponent.registro.cpaisnacimiento === 'US') {
            return true;
        }
        return false;
    }

    validarIndiciosFactaCRS(event: any) {
        this.informacionGeneralComponent.validarIndicioCdetalle();
    }

    verificarRolManCritico() {
        return this.lrolmancriticos.includes(this.appService.crol.toString());
    }
}
