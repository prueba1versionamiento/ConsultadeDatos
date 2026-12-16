import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { PersonaRefPersonalComponent } from '@cima/modulos/personas/creacionnaturales/submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { PersonaNaturalComponent } from '../../creacionempleado/submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../../creacionempleado/submodulos/infgeneral/componentes/_personaDetalle.component';
import { PersonaEmpleadoComponent } from '../../creacionempleado/submodulos/infgeneral/componentes/_personaEmpleado.component';
import { InformacionGeneralComponent } from '../../creacionempleado/submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../../creacionempleado/submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaComentarioComponent } from '../../creacionempleado/submodulos/comentarios/componentes/_personaComentario.component';
import { VinculacionFamiliarComponent } from '../../creacionempleado/submodulos/vinculacionfamiliar/componentes/_vinculacionFamiliar.component';
import { PersonaFormAcademicaComponent } from '../../creacionempleado/submodulos/formacademica/componentes/_personaFormAcademica.component';
import { PersonaExpLaboralComponent } from '../../creacionempleado/submodulos/explaboral/componentes/_personaExpLaboral.component';
import { PersonaCapacitacionComponent } from '../../creacionempleado/submodulos/capacitacion/componentes/_personaCapacitacion.component';
import { EmpleadoContratoComponent } from '../../creacionempleado/submodulos/contrato/componentes/_empleadoContrato.component';
import { PersonaVacacionesComponent } from '../../creacionempleado/submodulos/vacaciones/componentes/_personaVacaciones.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-info-empleado',
    templateUrl: 'informacionEmpleado.html',
    standalone: true,
    imports: [SharedModule,
        PersonaFormAcademicaComponent, PersonaExpLaboralComponent, PersonaDireccionComponent, PersonaComentarioComponent, EmpleadoContratoComponent,
        InformacionGeneralComponent, VinculacionFamiliarComponent, PersonaCapacitacionComponent, PersonaRefPersonalComponent, PersonaVacacionesComponent,
        PersonaEmpleadoComponent, PersonaNaturalComponent, PersonaDetalleComponent],
})
export class InformacionEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PersonaNaturalComponent, { static: true })
    personaNaturalComponent: PersonaNaturalComponent;

    @ViewChild(PersonaDetalleComponent, { static: true })
    personaDetalleComponent: PersonaDetalleComponent;

    @ViewChild(PersonaEmpleadoComponent, { static: true })
    personaEmpleadoComponent: PersonaEmpleadoComponent;

    @ViewChild(InformacionGeneralComponent, { static: false })
    informacionGeneralComponent: InformacionGeneralComponent;

    @ViewChild(PersonaDireccionComponent, { static: true })
    personaDireccionComponent: PersonaDireccionComponent;

    @ViewChild(PersonaComentarioComponent, { static: true })
    comentariosComponent: PersonaComentarioComponent;

    @ViewChild(VinculacionFamiliarComponent, { static: true })
    vinculacionFamiliarComponent: VinculacionFamiliarComponent;

    @ViewChild(PersonaFormAcademicaComponent, { static: true })
    formAcademicaComponent: PersonaFormAcademicaComponent;

    @ViewChild(PersonaExpLaboralComponent, { static: true })
    expLaboralComponent: PersonaExpLaboralComponent;

    @ViewChild(PersonaCapacitacionComponent, { static: true })
    capacitacionComponent: PersonaCapacitacionComponent;

    @ViewChild(PersonaRefPersonalComponent, { static: true })
    personaRefPersonalComponent: PersonaRefPersonalComponent;

    @ViewChild(EmpleadoContratoComponent, { static: true })
    contratoComponent: EmpleadoContratoComponent;

    @ViewChild(PersonaVacacionesComponent, { static: true })
    vacacionesComponent: PersonaVacacionesComponent;

    readOnly: boolean = true;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros, this.route);
        this.consultarCatalogos();

        this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
        this.mcampos.npersona = this.appService.dtoServicios.mradicacion['np'];
        //this.informacionGeneralComponent.mfiltros.cpersona = this.mcampos.cpersona;
        //this.informacionGeneralComponent..mfiltros.cpersona = this.mcampos.cpersona;
    }

    ngAfterViewInit() {
        this.route['queryParams'].subscribe((p: any) => {
            if (!this.esTabActual()) {
                return;
            }
            if (!this.estaVacio(p.cpersona)) {
                this.mcampos.cpersona = p.cpersona;
                this.mcampos.npersona = p.npersona;
                this.informacionGeneralComponent.mfiltros.cpersona = this.mcampos.cpersona;
                this.consultar();
            }
        });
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

        const conPersonaEmp = this.personaEmpleadoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaEmpleadoComponent.alias, conPersonaEmp);

        const conPersonaDireccion = this.personaDireccionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaDireccionComponent.alias, conPersonaDireccion);

        const conComentarios = this.comentariosComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.comentariosComponent.alias, conComentarios);

        const conVincFamiliar = this.vinculacionFamiliarComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.vinculacionFamiliarComponent.alias, conVincFamiliar);

        const conFormAcademica = this.formAcademicaComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.formAcademicaComponent.alias, conFormAcademica);

        const conExpLaboral = this.expLaboralComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.expLaboralComponent.alias, conExpLaboral);

        const conRefLaboral = this.expLaboralComponent.refLaboral.crearDtoConsulta();
        this.addConsultaPorAlias(this.expLaboralComponent.refLaboral.alias, conRefLaboral);

        const conCapacitacion = this.capacitacionComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.capacitacionComponent.alias, conCapacitacion);

        const conRefPersonal = this.personaRefPersonalComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.personaRefPersonalComponent.alias, conRefPersonal);

        const conContrato = this.contratoComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.contratoComponent.alias, conContrato);

        const conCargos = this.contratoComponent.cargos.crearDtoConsulta();
        this.addConsultaPorAlias(this.contratoComponent.cargos.alias, conCargos);

        const conVacaciones = this.vacacionesComponent.crearDtoConsulta();
        this.addConsultaPorAlias(this.vacacionesComponent.alias, conVacaciones);
    }

    private fijarFiltrosConsulta() {
        this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaEmpleadoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.comentariosComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.vinculacionFamiliarComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.formAcademicaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.expLaboralComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.expLaboralComponent.refLaboral.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.capacitacionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.personaRefPersonalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.contratoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.contratoComponent.cargos.mfiltros.pk_cpersona = this.mcampos.cpersona;
        this.vacacionesComponent.mfiltros.cpersona = this.mcampos.cpersona;
        this.informacionGeneralComponent.mfiltros.cpersona = this.mcampos.cpersona;

        this.personaNaturalComponent.fijarFiltrosConsulta();
        this.personaDetalleComponent.fijarFiltrosConsulta();
        this.personaEmpleadoComponent.fijarFiltrosConsulta();
        this.personaDireccionComponent.fijarFiltrosConsulta();
        this.comentariosComponent.fijarFiltrosConsulta();
        this.vinculacionFamiliarComponent.fijarFiltrosConsulta();
        this.formAcademicaComponent.fijarFiltrosConsulta();
        this.expLaboralComponent.fijarFiltrosConsulta();
        this.expLaboralComponent.refLaboral.fijarFiltrosConsulta();
        this.capacitacionComponent.fijarFiltrosConsulta();
        this.personaRefPersonalComponent.fijarFiltrosConsulta();
        this.contratoComponent.fijarFiltrosConsulta();
        this.contratoComponent.cargos.fijarFiltrosConsulta();
        this.vacacionesComponent.fijarFiltrosConsulta();
    }

    validaFiltrosConsulta(): boolean {
        return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
            && this.personaEmpleadoComponent.validaFiltrosRequeridos() && this.personaDireccionComponent.validaFiltrosRequeridos()
            && this.comentariosComponent.validaFiltrosRequeridos() && this.vinculacionFamiliarComponent.validaFiltrosRequeridos()
            && this.formAcademicaComponent.validaFiltrosRequeridos()
            && this.expLaboralComponent.validaFiltrosRequeridos() && this.expLaboralComponent.refLaboral.validaFiltrosRequeridos()
            && this.capacitacionComponent.validaFiltrosRequeridos() && this.personaRefPersonalComponent.validaFiltrosRequeridos()
            && this.contratoComponent.validaFiltrosRequeridos() && this.contratoComponent.cargos.validaFiltrosRequeridos()
            && this.vacacionesComponent.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        this.personaNaturalComponent.postQuery(resp);
        this.personaDetalleComponent.postQuery(resp);
        this.personaEmpleadoComponent.postQuery(resp);
        this.personaDireccionComponent.postQuery(resp);
        this.comentariosComponent.postQuery(resp);
        this.vinculacionFamiliarComponent.postQuery(resp);
        this.formAcademicaComponent.postQuery(resp);
        this.expLaboralComponent.postQuery(resp);
        this.expLaboralComponent.refLaboral.postQuery(resp);
        this.capacitacionComponent.postQuery(resp);
        this.personaRefPersonalComponent.postQuery(resp);
        this.contratoComponent.postQuery(resp);
        this.contratoComponent.cargos.postQuery(resp);
        this.vacacionesComponent.postQuery(resp);
    }


    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
            return;
        }
        super.addMantenimientoPorAlias(this.personaNaturalComponent.alias, this.personaNaturalComponent.getMantenimiento(1));
        super.addMantenimientoPorAlias(this.personaDetalleComponent.alias, this.personaDetalleComponent.getMantenimiento(2));
        super.addMantenimientoPorAlias(this.personaEmpleadoComponent.alias, this.personaEmpleadoComponent.getMantenimiento(3));
        super.addMantenimientoPorAlias(this.personaDireccionComponent.alias, this.personaDireccionComponent.getMantenimiento(4));
        super.addMantenimientoPorAlias(this.comentariosComponent.alias, this.comentariosComponent.getMantenimiento(5));
        super.addMantenimientoPorAlias(this.vinculacionFamiliarComponent.alias, this.vinculacionFamiliarComponent.getMantenimiento(7));
        super.addMantenimientoPorAlias(this.formAcademicaComponent.alias, this.formAcademicaComponent.getMantenimiento(8));
        super.addMantenimientoPorAlias(this.expLaboralComponent.alias, this.expLaboralComponent.getMantenimiento(9));
        super.addMantenimientoPorAlias(this.expLaboralComponent.refLaboral.alias, this.expLaboralComponent.refLaboral.getMantenimiento(10));
        super.addMantenimientoPorAlias(this.capacitacionComponent.alias, this.capacitacionComponent.getMantenimiento(11));
        super.addMantenimientoPorAlias(this.personaRefPersonalComponent.alias, this.personaRefPersonalComponent.getMantenimiento(12));
        super.addMantenimientoPorAlias(this.contratoComponent.alias, this.contratoComponent.getMantenimiento(13));
        super.addMantenimientoPorAlias(this.contratoComponent.cargos.alias, this.contratoComponent.cargos.getMantenimiento(14));
        super.addMantenimientoPorAlias(this.informacionGeneralComponent.alias, this.informacionGeneralComponent.getMantenimiento(15));

        this.rqMantenimiento.c_pk_cpersona = this.personaDetalleComponent.registro.pk.cpersona;

        this.rqMantenimiento.archivobytes = this.informacionGeneralComponent.firmaElectronicaComponent.rqMantenimiento.archivobytes;
        this.rqMantenimiento.nombrearchivo = this.informacionGeneralComponent.firmaElectronicaComponent.rqMantenimiento.nombrearchivo;
        this.rqMantenimiento.extension = this.informacionGeneralComponent.firmaElectronicaComponent.rqMantenimiento.extension;
        this.rqMantenimiento.passwordfirma = btoa(this.informacionGeneralComponent.firmaElectronicaComponent.registro.passwordfirma);

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        return this.personaNaturalComponent.validaGrabar() && this.personaDetalleComponent.validaGrabar() &&
            this.personaEmpleadoComponent.validaGrabar() && this.personaDireccionComponent.validaGrabar() &&
            this.comentariosComponent.validaGrabar() && this.vinculacionFamiliarComponent.validaGrabar() &&
            this.formAcademicaComponent.validaGrabar() &&
            this.expLaboralComponent.validaGrabar() && this.expLaboralComponent.refLaboral.validaGrabar() &&
            this.capacitacionComponent.validaGrabar() && this.personaRefPersonalComponent.validaGrabar() &&
            this.contratoComponent.validaGrabar() && this.contratoComponent.cargos.validaGrabar() &&
            this.informacionGeneralComponent.validaGrabar();
    }

    public postCommit(resp: any) {
        this.personaNaturalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaNaturalComponent.alias));
        this.personaDetalleComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDetalleComponent.alias));
        this.personaEmpleadoComponent.postCommit(resp, this.getDtoMantenimiento(this.personaEmpleadoComponent.alias));
        this.personaDireccionComponent.postCommit(resp, this.getDtoMantenimiento(this.personaDireccionComponent.alias));
        this.comentariosComponent.postCommit(resp, this.getDtoMantenimiento(this.comentariosComponent.alias));
        this.vinculacionFamiliarComponent.postCommit(resp, this.getDtoMantenimiento(this.vinculacionFamiliarComponent.alias));
        this.formAcademicaComponent.postCommit(resp, this.getDtoMantenimiento(this.formAcademicaComponent.alias));
        this.expLaboralComponent.postCommit(resp, this.getDtoMantenimiento(this.expLaboralComponent.alias));
        this.expLaboralComponent.refLaboral.postCommit(resp, this.getDtoMantenimiento(this.expLaboralComponent.refLaboral.alias));
        this.capacitacionComponent.postCommit(resp, this.getDtoMantenimiento(this.capacitacionComponent.alias));
        this.personaRefPersonalComponent.postCommit(resp, this.getDtoMantenimiento(this.personaRefPersonalComponent.alias));
        this.contratoComponent.postCommit(resp, this.getDtoMantenimiento(this.contratoComponent.alias));
        this.contratoComponent.cargos.postCommit(resp, this.getDtoMantenimiento(this.contratoComponent.cargos.alias));

        if (this.estaVacio(this.mcampos.cpersona) && !this.estaVacio(resp.c_pk_cpersona)) {
            this.mcampos.cpersona = resp.c_pk_cpersona;
            this.mcampos.npersona = resp.c_nombre;

            this.fijarFiltrosConsulta();
        }

        if (resp.cod == 'OK') {
            super.mostrarMensajeSuccess('TRANSACCION FINALIZADA CORRECTAMENTE');
            this.comentariosComponent.consultar();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrosProf: any = { 'pk_ccatalogo': 216 };
        const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosProf, {});
        consultaProf.cantidad = 1000;
        this.addConsultaCatalogos('PROFESION', consultaProf, this.personaNaturalComponent.lprofesion, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltrosEtnia: any = { 'pk_ccatalogo': 60 };
        const consultaEtnia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltrosEtnia, {});
        consultaEtnia.cantidad = 1000;
        this.addConsultaCatalogos('ETNIA', consultaEtnia, this.personaNaturalComponent.letnia, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroNivEstudios: any = { 'pk_ccatalogo': 212 };
        const consultaNivEstudios = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroNivEstudios, {});
        consultaNivEstudios.cantidad = 1000;
        this.addConsultaCatalogos('NIVELESTUDIOS', consultaNivEstudios, this.formAcademicaComponent.lnivelestudios, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroCargo: any = { 'pk_ccatalogo': 11 };
        const consultaCargos = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroCargo, {});
        consultaCargos.cantidad = 1000;
        this.addConsultaCatalogos('CARGO', consultaCargos, this.comentariosComponent.lcargo, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroTipoContrato: any = { 'pk_ccatalogo': 12 };
        const consultaTipoContrato = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoContrato, {});
        consultaTipoContrato.cantidad = 1000;
        this.addConsultaCatalogos('TIPCONTRATO', consultaTipoContrato, this.comentariosComponent.ltipocontrato, super.llenaListaCatalogo, 'pk.cdetalle');

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 1000;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.personaEmpleadoComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 1000;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.personaEmpleadoComponent.lagenciastotal, super.llenaListaCatalogo);


        const mfiltroTipoSangre: any = { 'pk_ccatalogo': 1030 };
        const consultaTipoSangre = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoSangre, {});
        consultaTipoSangre.cantidad = 1000;
        this.addConsultaCatalogos('TIPOSANGRE', consultaTipoSangre, this.personaEmpleadoComponent.ltiposangre, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroTipoLicencia: any = { 'pk_ccatalogo': 1031 };
        const consultaTipoLicencia = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfiltroTipoLicencia, {});
        consultaTipoLicencia.cantidad = 1000;
        this.addConsultaCatalogos('TIPOLICENCIA', consultaTipoLicencia, this.personaEmpleadoComponent.ltipolicencia, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroTipoDiscap: any = { 'pk_ccatalogo': 1032 };
        const consultaTipoDiscap = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroTipoDiscap, {});
        consultaTipoDiscap.cantidad = 1000;
        this.addConsultaCatalogos('TIPODISCAPACIDAD', consultaTipoDiscap, this.personaNaturalComponent.ltipodiscapacidad, super.llenaListaCatalogo, 'pk.cdetalle');


        const mfiltroGradoDiscap: any = { 'pk_ccatalogo': 9389 };
        const consultaGradoDiscap = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroGradoDiscap, {});
        consultaGradoDiscap.cantidad = 1000;
        this.addConsultaCatalogos('GRADODISCAPACIDAD', consultaGradoDiscap, this.personaNaturalComponent.lgradodiscapacidad, super.llenaListaCatalogo, 'pk.cdetalle');


        const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
        consTipoVinc.cantidad = 1000;
        this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.vinculacionFamiliarComponent.ltipovinculacion, super.llenaListaCatalogo, 'pk');

        const mfiltroTipoCap: any = { 'pk_ccatalogo': 9390 };
        const consTipoCap = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroTipoCap, {});
        consTipoCap.cantidad = 1000;
        this.addConsultaCatalogos('TIPOCAPACITACION', consTipoCap, this.capacitacionComponent.ltipocapacitacion, super.llenaListaCatalogo, 'pk.cdetalle');

        const consulta = super.crearConsulta('TthuTipoContrato', 'Y', 't.nombre', {}, {});
        consulta.cantidad = 100;
        this.addConsultaCatalogos('TIPOSCONTRATO', consulta, this.contratoComponent.ltiposcontrato, super.llenaListaCatalogo, 'pk.ctipocontrato');

        const consultaTiporegimen = super.crearConsulta('TthuTipoRegimen', 'Y', 't.nombre', {}, {});
        consulta.cantidad = 100;
        this.addConsultaCatalogos('TIPOSREGIMEN', consultaTiporegimen, this.contratoComponent.ltiporegimen, super.llenaListaCatalogo, 'pk');

        const consultaJornada = super.crearConsulta('TthuJornada', 'Y', 't.nombre', {}, {});
        consulta.cantidad = 100;
        this.addConsultaCatalogos('TIPOSJORNADA', consultaJornada, this.contratoComponent.ljornada, super.llenaListaCatalogo, 'pk.cjornada');

        const mfiltroCategoriaEmp: any = { 'pk_ccatalogo': 9391 };
        const consCategoriaEmp = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroCategoriaEmp, {});
        consCategoriaEmp.cantidad = 100;
        this.addConsultaCatalogos('CATEGORIAEMP', consCategoriaEmp, this.personaEmpleadoComponent.lcategoriaempleado, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroProveedorFirma: any = { 'pk_ccatalogo': 9392 };
        const consProveedorFirma = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroProveedorFirma, {});
        consProveedorFirma.cantidad = 100;
        this.addConsultaCatalogos('PROVEEDORFIRMA', consProveedorFirma, this.personaEmpleadoComponent.lproveedorfirmaelect, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltroMotSalida: any = { 'pk_ccatalogo': 9394 };
        const consMotSalida = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroMotSalida, {});
        consMotSalida.cantidad = 100;
        this.addConsultaCatalogos('MOTSALIDA', consMotSalida, this.expLaboralComponent.lmotivosalida, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        super.llenaListaCatalogo(this.formAcademicaComponent.lprofesion, resp.PROFESION, 'pk.cdetalle', true, null);
        super.llenaListaCatalogo(this.expLaboralComponent.lprofesion, resp.PROFESION, 'pk.cdetalle', true, null);
        super.llenaListaCatalogo(this.personaRefPersonalComponent.ltipovinculacion, resp.TIPOVINFAMILIAR, 'pk', true, null);
        this.informacionGeneralComponent.mfiltros.cpersona = this.mcampos.cpersona;
        this.informacionGeneralComponent.loadData();
        this.consultar();
    }
}
