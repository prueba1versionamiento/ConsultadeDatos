import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';

import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { PersonaNaturalComponent } from '../submodulos/infgeneral/componentes/_personaNatural.component';
import { PersonaDetalleComponent } from '../submodulos/infgeneral/componentes/_personaDetalle.component';
import { InformacionGeneralComponent } from '../submodulos/infgeneral/componentes/_informacionGeneral.component';
import { PersonaDireccionComponent } from '../submodulos/direccion/componentes/_personaDireccion.component';
import { PersonaEmpleadoComponent } from '../submodulos/infgeneral/componentes/_personaEmpleado.component';
import { VinculacionFamiliarComponent } from '../submodulos/vinculacionfamiliar/componentes/_vinculacionFamiliar.component';
import { PersonaComentarioComponent } from '../submodulos/comentarios/componentes/_personaComentario.component';
import { PersonaFormAcademicaComponent } from '../submodulos/formacademica/componentes/_personaFormAcademica.component';
import { PersonaExpLaboralComponent } from '../submodulos/explaboral/componentes/_personaExpLaboral.component';
import { PersonaCapacitacionComponent } from '../submodulos/capacitacion/componentes/_personaCapacitacion.component';
import { PersonaRefPersonalComponent } from '@cima/modulos/personas/creacionnaturales/submodulos/refpersonal/componentes/_personaRefPersonal.component';
import { EmpleadoContratoComponent } from '../submodulos/contrato/componentes/_empleadoContrato.component';
import { PersonaVacacionesComponent } from '../submodulos/vacaciones/componentes/_personaVacaciones.component';
import { EntradaSalidaComponent } from '../submodulos/entradasalida/componentes/_entradaSalida.component';
import { DocsTransaccionComponent } from '@cima/modulos/documentos/util/docstransaccion/componentes/docsTransaccion.component';
import { environment } from 'src/environments/environment';
import { InformacionAdicionalComponent } from '../submodulos/informacionadicional/componentes/informacionadicional.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DocsTransaccionModule } from '@cima/modulos/documentos/util/docstransaccion/docsTransaccion.module';

@Component({
  selector: 'app-creacion-empleado',
  templateUrl: 'creacionEmpleado.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, EntradaSalidaComponent,
    PersonaFormAcademicaComponent, PersonaExpLaboralComponent, PersonaDireccionComponent, PersonaComentarioComponent, EmpleadoContratoComponent,
    InformacionGeneralComponent, VinculacionFamiliarComponent, PersonaCapacitacionComponent, PersonaRefPersonalComponent, PersonaVacacionesComponent, DocsTransaccionModule,
    InformacionAdicionalComponent, PersonaEmpleadoComponent, PersonaNaturalComponent, PersonaDetalleComponent],
})
export class CreacionEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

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

  @ViewChild(EntradaSalidaComponent, { static: true })
  entradaSalidaComponent: EntradaSalidaComponent;

  @ViewChild(DocsTransaccionComponent, { static: false })
  docsportransaccion: DocsTransaccionComponent;

  @ViewChild(InformacionAdicionalComponent, { static: true })
  informacionAdicionalComponent: InformacionAdicionalComponent;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  public archivoCambioFunciones: Archivo;

  public archivoAceptacionProvisional: Archivo;

  public esConsultaDocumentos: boolean = false;

  constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
    super(router, appService, 'ABSTRACT', 'CREANATURALES', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {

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
  }

  selectRegistro(registro: any) {
    super.selectRegistro(registro);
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
    this.consultarSecuenciaDoc();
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

    const conEntradaSalida = this.entradaSalidaComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.entradaSalidaComponent.alias, conEntradaSalida);

    const conInformacionAdicional = this.informacionAdicionalComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.informacionAdicionalComponent.alias, conInformacionAdicional);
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
    this.entradaSalidaComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.informacionAdicionalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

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
    this.entradaSalidaComponent.fijarFiltrosConsulta();
    this.informacionAdicionalComponent.fijarFiltrosConsulta();
  }

  validaFiltrosConsulta(): boolean {
    return this.personaNaturalComponent.validaFiltrosRequeridos() && this.personaDetalleComponent.validaFiltrosRequeridos()
      && this.personaEmpleadoComponent.validaFiltrosRequeridos() && this.personaDireccionComponent.validaFiltrosRequeridos()
      && this.comentariosComponent.validaFiltrosRequeridos() && this.vinculacionFamiliarComponent.validaFiltrosRequeridos()
      && this.formAcademicaComponent.validaFiltrosRequeridos()
      && this.expLaboralComponent.validaFiltrosRequeridos() && this.expLaboralComponent.refLaboral.validaFiltrosRequeridos()
      && this.capacitacionComponent.validaFiltrosRequeridos() && this.personaRefPersonalComponent.validaFiltrosRequeridos()
      && this.contratoComponent.validaFiltrosRequeridos() && this.contratoComponent.cargos.validaFiltrosRequeridos()
      && this.vacacionesComponent.validaFiltrosRequeridos() && this.entradaSalidaComponent.validaFiltrosRequeridos()
      && this.informacionAdicionalComponent.validaFiltrosRequeridos();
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
    this.entradaSalidaComponent.postQuery(resp);
    this.informacionAdicionalComponent.postQuery(resp);
  }


  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (!this.personaDireccionComponent.validarDireccionPrincipal()) {
      return;
    }

    if (this.personaDetalleComponent.registro.email !== undefined && this.personaDetalleComponent.registro.email !== null) {
      this.personaDetalleComponent.registro.email = String(this.personaDetalleComponent.registro.email).replaceAll(" ", "");
    }

    if (this.personaEmpleadoComponent.registro.emailcorporativo !== undefined && this.personaEmpleadoComponent.registro.emailcorporativo !== null) {
      this.personaEmpleadoComponent.registro.emailcorporativo = String(this.personaEmpleadoComponent.registro.emailcorporativo).replaceAll(" ", "");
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
    super.addMantenimientoPorAlias(this.entradaSalidaComponent.alias, this.entradaSalidaComponent.getMantenimiento(15));
    super.addMantenimientoPorAlias(this.informacionGeneralComponent.alias, this.informacionGeneralComponent.getMantenimiento(16))
    super.addMantenimientoPorAlias(this.informacionAdicionalComponent.alias, this.informacionAdicionalComponent.getMantenimiento(17));

    this.rqMantenimiento.mdatos.esCambioLugarTrabajo = this.informacionGeneralComponent.rqMantenimiento.mdatos.esCambioLugarTrabajo;
    this.rqMantenimiento.mdatos.esCambioFuncionCargo = this.contratoComponent.cargos.esCambioFuncionCargo;
    this.rqMantenimiento.cUsuarioModifica = this.appService.dtoServicios.mradicacion.cusuario;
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
      this.formAcademicaComponent.validaGrabar() && this.entradaSalidaComponent.validaGrabar() &&
      this.expLaboralComponent.validaGrabar() && this.expLaboralComponent.refLaboral.validaGrabar() &&
      this.capacitacionComponent.validaGrabar() && this.personaRefPersonalComponent.validaGrabar() &&
      this.contratoComponent.validaGrabar() && this.contratoComponent.cargos.validaGrabar() &&
      this.informacionGeneralComponent.validaGrabar() && this.informacionAdicionalComponent.validaGrabar();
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
    this.entradaSalidaComponent.postCommit(resp, this.getDtoMantenimiento(this.entradaSalidaComponent.alias))
    this.informacionAdicionalComponent.postCommit(resp, this.getDtoMantenimiento(this.informacionAdicionalComponent.alias));

    if (resp.cod == 'OK') {
      if (this.estaVacio(this.mcampos.cpersona) && !this.estaVacio(resp.c_pk_cpersona)) {
        this.mcampos.cpersona = resp.c_pk_cpersona;
        this.mcampos.npersona = resp.c_nombre;
        this.fijarFiltrosConsulta();
      }
    }
  }

  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    if (this.tran === 6) {
      this.lovPersonas.mfiltrosesp.csocio = 'is not null';
    }
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.informacionGeneralComponent.mfiltros.cpersona = this.mcampos.cpersona;
      this.informacionGeneralComponent.loadData();
      this.consultar();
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

    const consultaTipoRegimen = super.crearConsulta('TthuTipoRegimen', 'Y', 't.nombre', {}, {});
    consultaTipoRegimen.cantidad = 100;
    this.addConsultaCatalogos('TIPOSREGIMEN', consultaTipoRegimen, this.contratoComponent.ltiporegimen, super.llenaListaCatalogo, 'pk');

    const conJornadas = super.crearConsulta('TthuJornada', 'Y', 't.nombre', {}, {});
    conJornadas.cantidad = 100;
    this.addConsultaCatalogos('JORNADAS', conJornadas, this.contratoComponent.ljornada, super.llenaListaCatalogo, 'pk.cjornada');

    const mfiltroCategoriaEmp: any = { 'pk_ccatalogo': 9391 };
    const consCategoriaEmp = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroCategoriaEmp, {});
    consCategoriaEmp.cantidad = 100;
    this.addConsultaCatalogos('CATEGORIAEMP', consCategoriaEmp, this.personaEmpleadoComponent.lcategoriaempleado, super.llenaListaCatalogo, 'pk.cdetalle');

    const mfiltroProveedorFirma: any = { 'pk_ccatalogo': 9392 };
    const consProveedorFirma = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroProveedorFirma, {});
    consProveedorFirma.cantidad = 100;
    this.addConsultaCatalogos('PROVEEDORFIRMA', consProveedorFirma, this.personaEmpleadoComponent.lproveedorfirmaelect, super.llenaListaCatalogo, 'pk.cdetalle');

    const conSucursalCargo = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    conSucursalCargo.cantidad = 1000;
    this.addConsultaCatalogos('SUCURSALCARGO', conSucursalCargo, this.contratoComponent.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const mfiltroMotSalida: any = { 'pk_ccatalogo': 9394 };
    const consMotSalida = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', mfiltroMotSalida, {});
    consMotSalida.cantidad = 100;
    this.addConsultaCatalogos('MOTSALIDA', consMotSalida, this.expLaboralComponent.lmotivosalida, super.llenaListaCatalogo, 'pk.cdetalle');

    this.addConsultaCatalogos('MOTENTRASALIDA', consMotSalida, this.entradaSalidaComponent.lcausas, super.llenaListaCatalogo, 'pk.cdetalle');

    const consultaTipoVivienda = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: 213 }, {});
    consultaTipoVivienda.cantidad = 1000;
    this.addConsultaCatalogos('TIPOVIVIENDA', consultaTipoVivienda, this.informacionAdicionalComponent.ltipovivienda, super.llenaListaCatalogo, 'pk.cdetalle');


    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    super.llenaListaCatalogo(this.formAcademicaComponent.lprofesion, resp.PROFESION, 'pk.cdetalle', true, null);
    super.llenaListaCatalogo(this.expLaboralComponent.lprofesion, resp.PROFESION, 'pk.cdetalle', true, null);
    super.llenaListaCatalogo(this.personaRefPersonalComponent.ltipovinculacion, resp.TIPOVINFAMILIAR, 'pk', true, null);
  }

  public consultarSecuenciaDoc() {
    const rqConsulta: any = new Object();
    rqConsulta.CODMODULOORIGEN = this.mod;
    rqConsulta.CODTRANSACCIONORIGEN = this.tran;
    rqConsulta.cmodulo = '14';
    rqConsulta.ctransaccion = '45';
    rqConsulta.cpersona = this.mcampos.cpersona;
    rqConsulta.CODIGOCONSULTA = 'IDRELACIONADOCONTRATOSTH';

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.contratoComponent.secuencia = resp.SECUENCIADOCTH;
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }
}
