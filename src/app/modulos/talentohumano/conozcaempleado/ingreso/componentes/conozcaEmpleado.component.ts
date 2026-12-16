import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component'
import { PersonaRefPersonalComponent } from '../submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { ConfirmationService } from 'primeng/api';
import { PersonaDireccionComponent } from '../submodulos/direccion/componentes/_personaDireccion.component';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { VinculacionFamiliarComponent } from '../submodulos/vinculacionfamiliar/componentes/_vinculacionFamiliar.component';
import { CuentasPersonalComponent } from '../submodulos/cuentas/componentes/_cuentasPersonal.component';
import { VehiculosComponent } from '../submodulos/vehiculos/componentes/_vehiculos.component';
import { EdificiosTerrenosComponent } from '../submodulos/edificiosterrenos/componentes/_edificiosterrenos.component';
import { MueblesEnseresComponent } from '../submodulos/mueblesenseres/componentes/_mueblesenseres.component';
import { AccionesParticipacionesComponent } from '../submodulos/accionesparticipaciones/componentes/_accionesparticipaciones.component';
import { PasivosComponent } from '../submodulos/pasivos/componentes/_pasivos.component';
import { GastosComponent } from '../submodulos/origenrecursos/componentes/_gastos.component';
import { IngresosComponent } from '../submodulos/origenrecursos/componentes/_ingresos.component';
import { InfoAcademicaComponent } from '../submodulos/infoacademica/componentes/__infoacademica.component';
import { InformacionAdicionalComponent } from '../submodulos/infoadicional/componentes/informacionadicional.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { OrigenRecursosComponent } from '../submodulos/origenrecursos/componentes/_origenrecursos.component';
import { PersonaTrabajoComponent } from '../submodulos/trabajo/componentes/_personaTrabajo.component';
import { PersonaTrabajoModule } from '../submodulos/trabajo/_personaTrabajo.module';

@Component({
    selector: 'app-conozca-empleado',
    templateUrl: 'conozcaEmpleado.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, PersonaRefPersonalComponent, CuentasPersonalComponent,
        MueblesEnseresComponent, AccionesParticipacionesComponent, PasivosComponent, OrigenRecursosComponent,
        VehiculosComponent, EdificiosTerrenosComponent, PersonaDireccionComponent, VinculacionFamiliarComponent,
        InformacionGeneralComponent, InfoAcademicaComponent, InformacionAdicionalComponent, GastosComponent, IngresosComponent, PersonaNaturalComponent, PersonaDetalleComponent,
        PersonaTrabajoModule
    ],
})
export class ConozcaEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaRefPersonalComponent, { static: true })
    personaRefPersonalComponent: PersonaRefPersonalComponent;

    @ViewChild(VinculacionFamiliarComponent, { static: true })
    vinculacionFamiliarComponent: VinculacionFamiliarComponent;

    @ViewChild('activos', { static: true })
    cuentasPersonalComponent: CuentasPersonalComponent;

    @ViewChild('otrosactivos', { static: true })
    otrosCuentasPersonalComponent: CuentasPersonalComponent;

    @ViewChild('cuentasporcobrar', { static: true })
    cxcCuentasPersonalComponent: CuentasPersonalComponent;


    @ViewChild(VehiculosComponent, { static: true })
    vehiculosComponent: VehiculosComponent;

    @ViewChild(EdificiosTerrenosComponent, { static: true })
    edificiosTerrenosComponent: EdificiosTerrenosComponent;

    @ViewChild(MueblesEnseresComponent, { static: true })
    mueblesEnseresComponent: MueblesEnseresComponent;

    @ViewChild(AccionesParticipacionesComponent, { static: true })
    accionesParticipacionesComponent: AccionesParticipacionesComponent;

    @ViewChild('pasivos', { static: true })
    pasivosComponent: PasivosComponent;

    @ViewChild('otrospasivos', { static: true })
    otrosPasivosComponent: PasivosComponent;

    @ViewChild(GastosComponent, { static: true })
    gastosComponent: GastosComponent;

    @ViewChild(IngresosComponent, { static: true })
    ingresosComponent: IngresosComponent;

    @ViewChild(InfoAcademicaComponent, { static: true })
    infoAcademicaComponent: InfoAcademicaComponent;

    @ViewChild(InformacionAdicionalComponent, { static: true })
    informacionadicionalComponent: InformacionAdicionalComponent;

    @ViewChild(PersonaTrabajoComponent, { static: true })
    personaTrabajoComponent: PersonaTrabajoComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    public anioRegistro: number = 0;

    public accionGrabar: boolean = true;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros, this.route);
    }

    ngAfterViewInit() {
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
        if (this.tran !== 1022) {
            if (this.estaVacio(this.mcampos.cpersona)) {
                this.mostrarMensajeError('PERSONA REQUERIDA');
                return;
            }

            if (this.tran == 62) {
                this.rqConsulta.CODIGOCONSULTA = 'CONOZCA-EMPLEADO-SINC-DATOS';
            }

            this.crearDtoConsulta();
            super.consultar();
        }
    }

    consultarEmpleado() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.otrosPasivosComponent.alias = 'PASIVOSOTROS';
        this.otrosCuentasPersonalComponent.alias = 'CUENTASPERSONALOTROS';
        this.cxcCuentasPersonalComponent.alias = 'CUENTASPORCOBRAR';

        this.fijarFiltrosConsulta();
        // Consulta datos.
        const conPersonaNatural = this.personaNaturalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaNaturalComponent.alias, conPersonaNatural);

        const conPersonaDetalle = this.personaDetalleComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDetalleComponent.alias, conPersonaDetalle);

        const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

        const conPersonaTrabajo = this.personaTrabajoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaTrabajoComponent.alias, conPersonaTrabajo);

        const conPersonaRefPersonal = this.personaRefPersonalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefPersonalComponent.alias, conPersonaRefPersonal);

        const conVincFamiliar = this.vinculacionFamiliarComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.vinculacionFamiliarComponent.alias, conVincFamiliar);

        const conFormInformacionAdicional = this.informacionadicionalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.informacionadicionalComponent.alias, conFormInformacionAdicional);

        if (this.tran == 63 || this.tran == 1021 || this.tran == 1022) {
            const conPersonaRefPersonal = this.personaRefPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.personaRefPersonalComponent.alias, conPersonaRefPersonal);

            const conFormActivos = this.cuentasPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.cuentasPersonalComponent.alias, conFormActivos);

            const conFormOtrosActivos = this.otrosCuentasPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.otrosCuentasPersonalComponent.alias, conFormOtrosActivos);

            const conFormCuentasCobrar = this.cxcCuentasPersonalComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.cxcCuentasPersonalComponent.alias, conFormCuentasCobrar);

            const conFormVehiculos = this.vehiculosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.vehiculosComponent.alias, conFormVehiculos);

            const conFormEdifTerrenos = this.edificiosTerrenosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.edificiosTerrenosComponent.alias, conFormEdifTerrenos);

            const conFormMueblesEnseres = this.mueblesEnseresComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.mueblesEnseresComponent.alias, conFormMueblesEnseres);

            const conFormAcciones = this.accionesParticipacionesComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.accionesParticipacionesComponent.alias, conFormAcciones);

            const conFormPasivos = this.pasivosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.pasivosComponent.alias, conFormPasivos);

            const conFormOtrosPasivos = this.otrosPasivosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.otrosPasivosComponent.alias, conFormOtrosPasivos);

            const conFormGastos = this.gastosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.gastosComponent.alias, conFormGastos);

            const conFormIngresoPrincipal = this.ingresosComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.ingresosComponent.alias, conFormIngresoPrincipal);

            const conFormInfoAcademica = this.infoAcademicaComponent.crearDtoConsulta();
            this.addConsultaPorAlias(this.infoAcademicaComponent.alias, conFormInfoAcademica);
        }

    }

    private fijarFiltrosConsulta() {
        //cambiar segun el caso de ingreso busca por el cpersona
        if (this.tran === 62) {
            this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.personaTrabajoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.personaRefPersonalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.vinculacionFamiliarComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
            this.informacionadicionalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        } else {
            this.personaNaturalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.personaNaturalComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.personaDetalleComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.personaDetalleComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.personaDireccionComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.personaDireccionComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.informacionadicionalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.informacionadicionalComponent.mfiltros.pk_anio = this.mcampos.anio;
        }


        //importantes
        if (this.tran === 63 || this.tran == 1021 || this.tran == 1022) {
            this.personaRefPersonalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.personaRefPersonalComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.personaTrabajoComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.personaTrabajoComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.vinculacionFamiliarComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.vinculacionFamiliarComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.cuentasPersonalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.cuentasPersonalComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.otrosCuentasPersonalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.otrosCuentasPersonalComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.cxcCuentasPersonalComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.cxcCuentasPersonalComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.vehiculosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.vehiculosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.edificiosTerrenosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.edificiosTerrenosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.mueblesEnseresComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.mueblesEnseresComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.accionesParticipacionesComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.accionesParticipacionesComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.pasivosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.pasivosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.otrosPasivosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.otrosPasivosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.gastosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.gastosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.ingresosComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.ingresosComponent.mfiltros.pk_anio = this.mcampos.anio;

            this.infoAcademicaComponent.mfiltros.pk_cconpersona = this.mcampos.cconpersona;
            this.infoAcademicaComponent.mfiltros.pk_anio = this.mcampos.anio;
        }


        this.personaNaturalComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.personaTrabajoComponent.fijarFiltrosConsulta();
        this.personaRefPersonalComponent.fijarFiltrosConsulta();
        this.vinculacionFamiliarComponent.fijarFiltrosConsulta();
        this.cuentasPersonalComponent.fijarFiltrosConsulta();
        this.otrosCuentasPersonalComponent.fijarFiltrosConsulta();
        this.cxcCuentasPersonalComponent.fijarFiltrosConsulta();
        this.vehiculosComponent.fijarFiltrosConsulta();
        this.edificiosTerrenosComponent.fijarFiltrosConsulta();
        this.mueblesEnseresComponent.fijarFiltrosConsulta();
        this.accionesParticipacionesComponent.fijarFiltrosConsulta();
        this.pasivosComponent.fijarFiltrosConsulta();
        this.otrosPasivosComponent.fijarFiltrosConsulta();
        this.gastosComponent.fijarFiltrosConsulta();
        this.ingresosComponent.fijarFiltrosConsulta();
        this.infoAcademicaComponent.fijarFiltrosConsulta();
        this.informacionadicionalComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaRefPersonalComponent.validaFiltrosRequeridos() && this.vinculacionFamiliarComponent.validaFiltrosRequeridos()
            && this.cuentasPersonalComponent.validaFiltrosRequeridos() && this.personaDireccionComponent.validaFiltrosRequeridos()
            && this.vehiculosComponent.validaFiltrosRequeridos() && this.edificiosTerrenosComponent.validaFiltrosRequeridos()
            && this.mueblesEnseresComponent.validaFiltrosRequeridos() && this.accionesParticipacionesComponent.validaFiltrosRequeridos()
            && this.pasivosComponent.validaFiltrosRequeridos() && this.gastosComponent.validaFiltrosRequeridos()
            && this.ingresosComponent.validaFiltrosRequeridos() && this.infoAcademicaComponent.validaFiltrosRequeridos()
            && this.otrosCuentasPersonalComponent.validaFiltrosRequeridos() && this.otrosPasivosComponent.validaFiltrosRequeridos()
            && this.informacionadicionalComponent.validaFiltrosRequeridos() && this.cxcCuentasPersonalComponent.validaFiltrosRequeridos()
            && this.personaTrabajoComponent.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.personaNaturalComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.personaTrabajoComponent.postQuery(resp);
        this.personaRefPersonalComponent.postQuery(resp);
        this.cuentasPersonalComponent.postQuery(resp);
        this.vehiculosComponent.postQuery(resp);
        this.edificiosTerrenosComponent.postQuery(resp);
        this.mueblesEnseresComponent.postQuery(resp);
        this.accionesParticipacionesComponent.postQuery(resp);
        this.pasivosComponent.postQuery(resp);
        this.gastosComponent.postQuery(resp);
        this.ingresosComponent.postQuery(resp);
        this.infoAcademicaComponent.postQuery(resp);
        this.otrosCuentasPersonalComponent.postQuery(resp);
        this.cxcCuentasPersonalComponent.postQuery(resp);
        this.otrosPasivosComponent.postQuery(resp);
        this.informacionadicionalComponent.postQuery(resp);
        this.vinculacionFamiliarComponent.postQuery(resp);

        if (resp.cod === 'OK') {
            if (this.informacionGeneralComponent.mostrareditar === false) {
                this.informacionGeneralComponent.mostrareditar = true;
            }
            if (this.informacionadicionalComponent.mostrareditar === false) {
                this.informacionadicionalComponent.mostrareditar = true;
            }
        }


        if (this.tran == 1021) {
            this.informacionGeneralComponent.mostrareditar = false;

            this.vinculacionFamiliarComponent.editable = false;
            this.vinculacionFamiliarComponent.ins = false;

            this.personaRefPersonalComponent.editable = false;
            this.personaRefPersonalComponent.ins = false;

            this.personaDireccionComponent.editable = false;
            this.personaDireccionComponent.ins = false;

            this.personaTrabajoComponent.editable = false;
            this.personaTrabajoComponent.ins = false;

            this.vehiculosComponent.editable = false;
            this.vehiculosComponent.ins = false;

            this.edificiosTerrenosComponent.editable = false;
            this.edificiosTerrenosComponent.ins = false;

            this.mueblesEnseresComponent.editable = false;
            this.mueblesEnseresComponent.ins = false;

            this.accionesParticipacionesComponent.editable = false;
            this.accionesParticipacionesComponent.ins = false;

            this.pasivosComponent.editable = false;
            this.pasivosComponent.ins = false;

            this.gastosComponent.editable = false;
            this.gastosComponent.ins = false;

            this.infoAcademicaComponent.editable = false;
            this.infoAcademicaComponent.ins = false;

            this.infoAcademicaComponent.editable = false;
            this.infoAcademicaComponent.ins = false;

            this.cuentasPersonalComponent.editable = false;
            this.cuentasPersonalComponent.ins = false;

            this.otrosCuentasPersonalComponent.editable = false;
            this.otrosCuentasPersonalComponent.ins = false;

            this.cxcCuentasPersonalComponent.editable = false;
            this.cxcCuentasPersonalComponent.ins = false;

            this.otrosPasivosComponent.editable = false;
            this.otrosPasivosComponent.ins = false;

            this.informacionadicionalComponent.mostrareditar = false;
            this.informacionadicionalComponent.editable = false;
            this.informacionadicionalComponent.ins = false;
        }
    }

    grabar(): void {
        if (!this.grabo) {
            this.limpiarMensajes();

            let tipoidentificacion = this.informacionGeneralComponent.detalle.registro.tipoidentificacdetalle;
            let nacionalidadseleccionada = this.informacionGeneralComponent.natural.registro.cnacionalidad;
            if (nacionalidadseleccionada === 'ECU' && tipoidentificacion !== 'C') {
                return this.mostrarMensajeError("TIPO DE IDENTIFICACIÓN NO VÁLIDO PARA ESTA NACIONALIDAD");
            }

            var trimIdentificacion = this.personaDetalleComponent.registro.identificacion.replace(/\s/g, "");
            if (trimIdentificacion.length < 5) {
                return this.mostrarMensajeError("LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES");
            }

            if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
                this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
            }

            if (!this.validarEmail(this.personaDetalleComponent.registro.email)) {
                return;
            }
            this.lmantenimiento = []; // Encerar Mantenimiento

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

            let fcontable = this.appService.dtoServicios.mradicacion.fcontable.toString();
            let anioContableString = fcontable.substring(0, Math.min(4, fcontable.length));
            let anioContable = parseInt(anioContableString);

            if (this.tran == 62) {
                this.personaDireccionComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaTrabajoComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaNaturalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaDetalleComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaRefPersonalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.vinculacionFamiliarComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.informacionadicionalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                })
            }

            if ((this.tran == 63 || this.tran == 1022) && anioContable > this.anioRegistro) {
                this.rqMantenimiento.c_pk_anio = this.personaDetalleComponent.registro.pk.anio;
                this.rqMantenimiento.cambio_anio = true;

                this.personaNaturalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaDetalleComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaDireccionComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaTrabajoComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.personaRefPersonalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.vinculacionFamiliarComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.cuentasPersonalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.vehiculosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.edificiosTerrenosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.mueblesEnseresComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.accionesParticipacionesComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.pasivosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });


                this.gastosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.ingresosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.infoAcademicaComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.otrosCuentasPersonalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.cxcCuentasPersonalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.otrosPasivosComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                });

                this.informacionadicionalComponent.lregistros.forEach(element => {
                    element.mdatos.anio = anioContable
                })

            } else {
                this.rqMantenimiento.cambio_anio = false;
            }

            super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
            super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
            super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(3));
            super.addMantenimientoPorAlias(this.personaRefPersonalComponent.alias, this.personaRefPersonalComponent.getMantenimiento(4));
            super.addMantenimientoPorAlias(this.vinculacionFamiliarComponent.alias, this.vinculacionFamiliarComponent.getMantenimiento(5));
            super.addMantenimientoPorAlias(this.cuentasPersonalComponent.alias, this.cuentasPersonalComponent.getMantenimiento(6));
            super.addMantenimientoPorAlias(this.vehiculosComponent.alias, this.vehiculosComponent.getMantenimiento(7));
            super.addMantenimientoPorAlias(this.edificiosTerrenosComponent.alias, this.edificiosTerrenosComponent.getMantenimiento(8));
            super.addMantenimientoPorAlias(this.mueblesEnseresComponent.alias, this.mueblesEnseresComponent.getMantenimiento(9));
            super.addMantenimientoPorAlias(this.accionesParticipacionesComponent.alias, this.accionesParticipacionesComponent.getMantenimiento(10));
            super.addMantenimientoPorAlias(this.pasivosComponent.alias, this.pasivosComponent.getMantenimiento(11));
            super.addMantenimientoPorAlias(this.gastosComponent.alias, this.gastosComponent.getMantenimiento(12));
            super.addMantenimientoPorAlias(this.ingresosComponent.alias, this.ingresosComponent.getMantenimiento(13));
            super.addMantenimientoPorAlias(this.infoAcademicaComponent.alias, this.infoAcademicaComponent.getMantenimiento(14));
            super.addMantenimientoPorAlias(this.otrosCuentasPersonalComponent.alias, this.otrosCuentasPersonalComponent.getMantenimiento(15));
            super.addMantenimientoPorAlias(this.otrosPasivosComponent.alias, this.otrosPasivosComponent.getMantenimiento(16));
            super.addMantenimientoPorAlias(this.informacionadicionalComponent.alias, this.informacionadicionalComponent.getMantenimiento(17));
            super.addMantenimientoPorAlias(this.cxcCuentasPersonalComponent.alias, this.cxcCuentasPersonalComponent.getMantenimiento(18));
            super.addMantenimientoPorAlias(this.personaTrabajoComponent.alias, this.personaTrabajoComponent.getMantenimiento(19));

            this.rqMantenimiento.c_pk_cconpersona = this.personaDetalleComponent.registro.pk.cconpersona;
            this.rqMantenimiento.c_persona = this.personaDetalleComponent.registro.cpersona;

            if (this.tran === 62) {
                this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;
            } else {
                this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.cpersona;
            }
            // para adicionar otros entity bean super.addMantenimientoPorAlias('alias',mantenimiento);  pude ser de otros componentes
            super.grabar();
        } else {
            this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }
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


    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar()
            && this.personaRefPersonalComponent.validaGrabar() && this.personaDireccionComponent.validaGrabar()
            && this.vinculacionFamiliarComponent.validaGrabar() && this.cuentasPersonalComponent.validaGrabar()
            && this.vehiculosComponent.validaGrabar() && this.edificiosTerrenosComponent.validaGrabar()
            && this.mueblesEnseresComponent.validaGrabar() && this.accionesParticipacionesComponent.validaGrabar()
            && this.pasivosComponent.validaGrabar() && this.infoAcademicaComponent.validaGrabar()
            && this.otrosCuentasPersonalComponent.validaGrabar() && this.otrosPasivosComponent.validaGrabar()
            && this.informacionadicionalComponent.validaGrabar() && this.cxcCuentasPersonalComponent.validaGrabar()
            && this.personaTrabajoComponent.validaGrabar() && this.ingresosComponent.validaGrabar() && this.gastosComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        if (!this.estaVacio(this.rqMantenimiento.cmodulo) && (this.rqMantenimiento.cmodulo == 3 && this.rqMantenimiento.ctransaccion == 13)) {
            this.mostrarMensajeInfo('PARA PODER GUARDAR LA PERSONA PRIMERO SE DEBE APROBAR LA SOLICITUD QUE ACABA DE ENVIAR');
        } else {
            this.personaNaturalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
            this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
            this.personaDireccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
            this.personaRefPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefPersonalComponent.alias));
            this.vinculacionFamiliarComponent.postCommit(resp, this.getDtoMantenimiento(this.vinculacionFamiliarComponent.alias));
            this.cuentasPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.cuentasPersonalComponent.alias));
            this.vehiculosComponent.postCommit(resp, this.getDtoMantenimiento(this.vehiculosComponent.alias));
            this.edificiosTerrenosComponent.postCommit(resp, this.getDtoMantenimiento(this.edificiosTerrenosComponent.alias));
            this.mueblesEnseresComponent.postCommit(resp, this.getDtoMantenimiento(this.mueblesEnseresComponent.alias));
            this.accionesParticipacionesComponent.postCommit(resp, this.getDtoMantenimiento(this.accionesParticipacionesComponent.alias));
            this.pasivosComponent.postCommit(resp, this.getDtoMantenimiento(this.pasivosComponent.alias));
            this.gastosComponent.postCommit(resp, this.getDtoMantenimiento(this.gastosComponent.alias));
            this.ingresosComponent.postCommit(resp, this.getDtoMantenimiento(this.ingresosComponent.alias));
            this.infoAcademicaComponent.postCommit(resp, this.getDtoMantenimiento(this.infoAcademicaComponent.alias));
            this.otrosCuentasPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.otrosCuentasPersonalComponent.alias));
            this.otrosPasivosComponent.postCommit(resp, this.getDtoMantenimiento(this.otrosPasivosComponent.alias));
            this.informacionadicionalComponent.postCommit(resp, this.getDtoMantenimiento(this.informacionadicionalComponent.alias));
            this.cxcCuentasPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.cxcCuentasPersonalComponent.alias));
            this.personaTrabajoComponent.postCommit(resp, this.getDtoMantenimiento(this.personaTrabajoComponent.alias));
        }


        this.informacionGeneralComponent.rqConsulta.capturafinicio = this.fechaToStringFull(new Date());
        this.informacionGeneralComponent.descargarReporteActDatosNaturales();
        this.informacionGeneralComponent.ocultaRepActualizacion = true;

        // Cauando se envia a guardar solicitud listas negras se cambia el modulo transaccion por la 3-13, poer eso siempre que se graba la persona se coloca
        // nuevamente el modulo transaccion inicial
        this.rqMantenimiento.cmodulo = this.mod;
        this.rqMantenimiento.ctransaccion = this.tran;
    }



    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.cconpersona = reg.registro.cconpersona;
            this.mcampos.anio = reg.registro.anio;
            this.anioRegistro = reg.registro.anio;
            this.consultar();
        }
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

        const consultaVincFam = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('VINFAMILIAR', consultaVincFam, this.personaRefPersonalComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
        consTipoVinc.cantidad = 100;
        this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.vinculacionFamiliarComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const mfiltroTipoCuenta: any = { 'pk_ccatalogo': 610 };
        const consultaTipoCuenta = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoCuenta, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('TIPOCUENTAS', consultaTipoCuenta, null, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroTipoVehiculo: any = { 'pk_ccatalogo': 604 };
        const consultaTipoVehiculo = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoVehiculo, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('TIPOVEHICULOS', consultaTipoVehiculo, this.vehiculosComponent.ltipovehiculo, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroTipoBien: any = { 'pk_ccatalogo': 224 };
        const consultaTipoBien = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoBien, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('TIPOBIENES', consultaTipoBien, this.edificiosTerrenosComponent.ltipobien, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroAcciones: any = { 'pk_ccatalogo': 611 };
        const consultaAcciones = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroAcciones, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('TIPOACTIVIDADECONOMICA', consultaAcciones, this.accionesParticipacionesComponent.lactividadeconomica, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroPasivos: any = { 'pk_ccatalogo': 612 };
        const consultaPasivos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroPasivos, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('TIPOPASIVOS', consultaPasivos, this.pasivosComponent.ltipoPasivos, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroEstadoAcademico: any = { 'pk_ccatalogo': 614 };
        const consultaEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroEstadoAcademico, {});
        consultaVincFam.cantidad = 30;
        this.addConsultaCatalogos('ESTADOACADEMICO', consultaEstado, this.infoAcademicaComponent.lestadoAcademico, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaTipoReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 70 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('RELIGION', consultaTipoReligion, this.personaNaturalComponent.lreligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaComparteReligion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 71 }, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('COMPARTERELIGION', consultaComparteReligion, this.personaNaturalComponent.lcompartereligion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaTipoVivienda = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 213 }, {});
        consultaTipoVivienda.cantidad = 10;
        this.addConsultaCatalogos('TIPOVIVIENDA', consultaTipoVivienda, this.informacionadicionalComponent.ltipovivienda, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaCargos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 11 }, {});
        consultaCargos.cantidad = 100;
        this.addConsultaCatalogos('CARGO', consultaCargos, this.personaTrabajoComponent.lcargo, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaIndiciosFacta = super.crearConsulta('TperEstatusIndiciosFatca', 'Y', 't.nombre', { pk_tipodepersona: 'N', activo: true }, null, null);
        consultaIndiciosFacta.cantidad = 20;
        this.addConsultaCatalogos('ESTATUSINDICIOSFATCA', consultaIndiciosFacta, this.personaDetalleComponent.lestatusfacta, super.llenaListaCatalogo, 'pk.cestatustin');

        const consultaTipoContrato = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 12 }, {});
        consultaTipoContrato.cantidad = 100;
        this.addConsultaCatalogos('TIPCONTRATO', consultaTipoContrato, this.personaTrabajoComponent.ltipocontrato, super.llenaListaCatalogo, 'pk.cdetalle');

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
        let lparams = resp.TIPOCUENTAS;
        if (lparams) {
            lparams.forEach(item => {
                if (item.pk.cdetalle != '05')
                    this.cuentasPersonalComponent.ltipocuentas.push({ label: item.nombre, value: item.pk.cdetalle });
            });
        }
    }

}
