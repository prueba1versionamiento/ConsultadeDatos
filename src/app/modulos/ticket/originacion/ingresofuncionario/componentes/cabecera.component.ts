import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TicIngresoComponent } from '../submodulos/_tic.ingreso.component';
import { ConfirmationService } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { PersonaDetalleComponent } from '../submodulos/_personaDetalle.component';
import { PersonaNaturalComponent } from '../submodulos/_personaNatural.component';
import { PersonaDireccionComponent } from '../submodulos/_personaDireccion.component';
import { TicInformacionGeneralComponent } from '../submodulos/_tic.informacionGeneral.component';
import { SharedModule } from '../../../../../util/shared/shared.module';
@Component({
  selector: 'app-cabecera',
  templateUrl: 'cabecera.html',
  standalone: true,
  imports: [SharedModule, TicInformacionGeneralComponent, PersonaDetalleComponent, PersonaDireccionComponent, PersonaNaturalComponent, TicIngresoComponent]
})
export class CabeceraComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(TicIngresoComponent, { static: true })
  ingresoComponente: TicIngresoComponent;

  @ViewChild(PersonaNaturalComponent, { static: true })
  personaNaturalComponent: PersonaNaturalComponent;

  @ViewChild(PersonaDetalleComponent, { static: true })
  personaDetalleComponent: PersonaDetalleComponent;

  @ViewChild(PersonaDireccionComponent, { static: true })
  personaDireccionComponent: PersonaDireccionComponent;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'ABSTRACT', 'INGRESOTICKET', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.mcampos.cpersona = this.appService.dtoServicios.mradicacion['cp'];
    this.mcampos.npersona = this.appService.dtoServicios.mradicacion['np'];
    this.personaDetalleComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.personaNaturalComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.personaDireccionComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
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
    this.lconsulta = [];
    this.fijarFiltrosConsulta();

  }

  private fijarFiltrosConsulta() {

  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {

  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.csolicitud = this.mcampos.ticketid;
    this.ingresoComponente.llenarDatosFuncionario();
    this.armaNombres();
    this.ingresoComponente.registro.cpersona = this.mcampos.cpersona;
    this.ingresoComponente.registro.tipodepersona = this.personaDetalleComponent.registro.tipodepersona;
    this.ingresoComponente.registro.identificacion = this.personaDetalleComponent.registro.identificacion;
    this.ingresoComponente.registro.tipoidenticcatalogo = this.personaDetalleComponent.registro.tipoidentificaccatalogo;
    this.ingresoComponente.registro.tipoidenticdetalle = this.personaDetalleComponent.registro.tipoidentificacdetalle;
    this.ingresoComponente.mcampos.nombre = this.personaDetalleComponent.registro.nombre;
    this.ingresoComponente.registro.email = this.personaDetalleComponent.registro.mdatos.emailcorporativo;
    this.ingresoComponente.registro.celular = this.personaDetalleComponent.registro.celular;
    this.llenarDatosDireccion();

    if (this.estaVacio(this.personaDetalleComponent.registro.mdatos.emailcorporativo)) {
      this.mostrarMensajeError('SE REQUIERE EMAIL CORPORATIVO');
      return;
    }

    if (this.estaVacio(this.ingresoComponente.registro.descripcion)) {
      this.mostrarMensajeError('SE REQUIERE INGRESAR LA QUEJA O SUGERENCIA');
      return;
    }

    var trimDescripcion = this.ingresoComponente.registro.descripcion.trim().replace(/\s+/gi, ' ');
    if (trimDescripcion.length <= 8) {
      this.mostrarMensajeError('LONGITUD DE CAMPO DESCRIPCIÓN NO PERMITIDA');
      return;
    }

    super.addMantenimientoPorAlias(this.ingresoComponente.alias, this.ingresoComponente.getMantenimiento(1));

    super.grabar({ baseurl: environment.ZIMA_CORE_API, multiplecommit: false });
  }

  validaGrabar() {
    return this.ingresoComponente.validaGrabar('SE REQUIERE INGRESAR LA QUEJA O SUGERENCIA');
  }

  public crearDtoMantenimiento() {
    // No existe para el padre
  }

  public postCommit(resp: any) {
  }

  armaNombres() {
    const a1 = (this.personaNaturalComponent.registro.apellidopaterno == null) ? "" : this.personaNaturalComponent.registro.apellidopaterno;
    const a2 = (this.personaNaturalComponent.registro.apellidomaterno == null) ? "" : this.personaNaturalComponent.registro.apellidomaterno;
    const n1 = (this.personaNaturalComponent.registro.primernombre == null) ? "" : this.personaNaturalComponent.registro.primernombre;
    const n2 = (this.personaNaturalComponent.registro.segundonombre == null) ? "" : this.personaNaturalComponent.registro.segundonombre;
    const nombres: String = n1 + " " + n2;
    const apellidos: String = a1 + " " + a2;
    this.ingresoComponente.registro.apellidos = apellidos;
    this.ingresoComponente.registro.nombres = nombres;
  }

  llenarDatosDireccion() {
    this.ingresoComponente.registro.cpais = this.personaDireccionComponent.registro.cpais;
    this.ingresoComponente.registro.cpprovincia = this.personaDireccionComponent.registro.cpprovincia;
    this.ingresoComponente.registro.ccanton = this.personaDireccionComponent.registro.ccanton;
    this.ingresoComponente.registro.cciudad = this.personaDireccionComponent.registro.cciudad;
    this.ingresoComponente.registro.cparroquia = this.personaDireccionComponent.registro.cparroquia;
  }
}