import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';


import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { InfoGeneralDirectivoComponent } from '../submodulos/infogeneral/componentes/infogeneral-directivo.component';
import { PerNaturalInfoComponent } from '../submodulos/infogeneral/componentes/pernatural-info.component';
import { PerDetalleInfoComponent } from '../submodulos/infogeneral/componentes/perdetalle-info.component';
import { DirectivoInfoComponent } from '../submodulos/infogeneral/componentes/directivo-info.component';
import { RegSelectedLovI } from '../../../personas/lov/personas/interfaces/LovPersonaI.interface';
import { PerDireccionDirectivoComponent } from '../submodulos/direccion/componentes/perDireccion-dir.component';
import { DetFinancieroDirectivoComponent } from '../submodulos/detallefinanciero/componentes/dirdetfinanciero.component';
import { InversionFondoDirectivoComponent } from '../submodulos/inversionfondo/componentes/dirinversionfondo.component';
import { ParticipacionDirectivoComponent } from '../submodulos/participacion/componentes/dirparticipacion.component';
import { DerechoDirectivoComponent } from '../submodulos/derecho/componentes/derecho-dir.component';
import { CuentaxCobrarDirectivoComponent } from '../submodulos/cuentaxcobrar/componentes/cuentaxcobrar-dir.component';
import { VehiculoDirectivoComponent } from '../submodulos/vehiculo/componentes/vehiculo-dir.component';
import { BienesDirectivoComponent } from '../submodulos/bienes/componentes/bienes-directivo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-directivo-creacion',
  templateUrl: 'creaciondirectivo.html',
  standalone: true,
  imports: [
    SharedModule,
    InfoGeneralDirectivoComponent, PerDetalleInfoComponent, PerNaturalInfoComponent, DirectivoInfoComponent, PerDireccionDirectivoComponent,
    DetFinancieroDirectivoComponent,
    InversionFondoDirectivoComponent,
    ParticipacionDirectivoComponent,
    VehiculoDirectivoComponent,
    BienesDirectivoComponent,
    CuentaxCobrarDirectivoComponent,
    DerechoDirectivoComponent,
    LovPersonasComponent,
  ],
})
export class CreacionDirectivoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(PerNaturalInfoComponent, { static: true })
  perNaturalInfoComponent: PerNaturalInfoComponent;

  @ViewChild(PerDetalleInfoComponent, { static: true })
  perDetalleInfoComponent: PerDetalleInfoComponent;

  @ViewChild(DirectivoInfoComponent, { static: true })
  directivoInfoComponent: DirectivoInfoComponent;

  @ViewChild(InfoGeneralDirectivoComponent, { static: false })
  infoGeneralDirectivoComponent: InfoGeneralDirectivoComponent;

  //Direccion
  @ViewChild(PerDireccionDirectivoComponent, { static: true })
  perDireccionDirectivoComponent: PerDireccionDirectivoComponent;

  //Detalle Financiero
  @ViewChild(DetFinancieroDirectivoComponent, { static: true })
  detFinancieroDirectivoComponent: DetFinancieroDirectivoComponent;

  // Inversion y Fondo
  @ViewChild(InversionFondoDirectivoComponent, { static: true })
  inversionFondoDirectivoComponent: InversionFondoDirectivoComponent;

  // Participaciones y Acciones
  @ViewChild(ParticipacionDirectivoComponent, { static: true })
  participacionDirectivoComponent: ParticipacionDirectivoComponent;

  //Derechos
  @ViewChild(DerechoDirectivoComponent, { static: true })
  derechoDirectivoComponent: DerechoDirectivoComponent;

  //Cuentas por cobrar
  @ViewChild(CuentaxCobrarDirectivoComponent, { static: true })
  cuentaxCobrarDirectivoComponent: CuentaxCobrarDirectivoComponent;

  //Vehiculo
  @ViewChild(VehiculoDirectivoComponent, { static: true })
  vehiculoDirectivoComponent: VehiculoDirectivoComponent;

  // Bienes
  @ViewChild(BienesDirectivoComponent, { static: true })
  bienesDirectivoComponent: BienesDirectivoComponent;

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonas: LovPersonasComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'CREADIRECTIVOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros, this.route);
    this.consultarCatalogo();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
  }

  actualizar() {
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

  private fijarFiltrosConsulta() {
    this.perNaturalInfoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.perDetalleInfoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.directivoInfoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.perDireccionDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.detFinancieroDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.inversionFondoDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.participacionDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.derechoDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.cuentaxCobrarDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.vehiculoDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;
    this.bienesDirectivoComponent.mfiltros.pk_cpersona = this.mcampos.cpersona;

    this.perNaturalInfoComponent.fijarFiltrosConsulta();
    this.perDetalleInfoComponent.fijarFiltrosConsulta();
    this.directivoInfoComponent.fijarFiltrosConsulta();

    this.perDireccionDirectivoComponent.fijarFiltrosConsulta();
    this.detFinancieroDirectivoComponent.fijarFiltrosConsulta();
    this.inversionFondoDirectivoComponent.fijarFiltrosConsulta();
    this.participacionDirectivoComponent.fijarFiltrosConsulta();
    this.derechoDirectivoComponent.fijarFiltrosConsulta();
    this.cuentaxCobrarDirectivoComponent.fijarFiltrosConsulta();
    this.vehiculoDirectivoComponent.fijarFiltrosConsulta();
    this.bienesDirectivoComponent.fijarFiltrosConsulta();
  }

  crearDtoConsulta() {
    this.fijarFiltrosConsulta();

    const consPerNaturtal = this.perNaturalInfoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.perNaturalInfoComponent.alias, consPerNaturtal);

    const consPerDetalle = this.perDetalleInfoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.perDetalleInfoComponent.alias, consPerDetalle);

    const consDirectivo = this.directivoInfoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.directivoInfoComponent.alias, consDirectivo);

    const consDireccion = this.perDireccionDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.perDireccionDirectivoComponent.alias, consDireccion);

    const consDetFinanciero = this.detFinancieroDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.detFinancieroDirectivoComponent.alias, consDetFinanciero);

    const consInversionFondo = this.inversionFondoDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.inversionFondoDirectivoComponent.alias, consInversionFondo);

    const consParticipacion = this.participacionDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.participacionDirectivoComponent.alias, consParticipacion);

    const consDerecho = this.derechoDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.derechoDirectivoComponent.alias, consDerecho);

    const consCtasXCobrar = this.cuentaxCobrarDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.cuentaxCobrarDirectivoComponent.alias, consCtasXCobrar);

    const consVehiculo = this.vehiculoDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.vehiculoDirectivoComponent.alias, consVehiculo);

    const consBienes = this.bienesDirectivoComponent.crearDtoConsulta();
    this.addConsultaPorAlias(this.bienesDirectivoComponent.alias, consBienes);
  }

  validaFiltrosConsulta(): boolean {
    const valida: boolean = this.perNaturalInfoComponent.validaFiltrosConsulta()
      && this.perDetalleInfoComponent.validaFiltrosConsulta()
      && this.directivoInfoComponent.validaFiltrosConsulta()
      && this.perDireccionDirectivoComponent.validaFiltrosConsulta()
      && this.detFinancieroDirectivoComponent.validaFiltrosConsulta()
      && this.inversionFondoDirectivoComponent.validaFiltrosConsulta()
      && this.participacionDirectivoComponent.validaFiltrosConsulta()
      && this.derechoDirectivoComponent.validaFiltrosConsulta()
      && this.cuentaxCobrarDirectivoComponent.validaFiltrosConsulta()
      && this.vehiculoDirectivoComponent.validaFiltrosConsulta()
      && this.bienesDirectivoComponent.validaFiltrosConsulta();

    return valida;
  }


  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    this.perNaturalInfoComponent.postQuery(resp);
    this.perDetalleInfoComponent.postQuery(resp);
    this.directivoInfoComponent.postQuery(resp);
    this.perDireccionDirectivoComponent.postQuery(resp);
    this.detFinancieroDirectivoComponent.postQuery(resp);
    this.inversionFondoDirectivoComponent.postQuery(resp);
    this.participacionDirectivoComponent.postQuery(resp);
    this.derechoDirectivoComponent.postQuery(resp);
    this.cuentaxCobrarDirectivoComponent.postQuery(resp);
    this.vehiculoDirectivoComponent.postQuery(resp);
    this.bienesDirectivoComponent.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // CONSULTA DE CANTALOGO
  consultarCatalogo() {
    this.encerarConsultaCatalogos();

    const mfilTipoIdentificacion: any = { 'pk_ccatalogo': 7 };
    const queryTipIdent = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', mfilTipoIdentificacion, {});
    this.addConsultaCatalogos('TIPIDENTIFICACION', queryTipIdent, this.perDetalleInfoComponent.ltipoidentificacion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();

  }
  // Fin CONSULTA CATALOGO *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();

    super.addMantenimientoPorAlias(
      this.perNaturalInfoComponent.alias,
      this.perNaturalInfoComponent.getMantenimiento(1)
    );
    super.addMantenimientoPorAlias(
      this.perDetalleInfoComponent.alias,
      this.perDetalleInfoComponent.getMantenimiento(2)
    );
    super.addMantenimientoPorAlias(
      this.directivoInfoComponent.alias,
      this.directivoInfoComponent.getMantenimiento(3)
    );

    super.addMantenimientoPorAlias(
      this.perDireccionDirectivoComponent.alias,
      this.perDireccionDirectivoComponent.getMantenimiento(4)
    );

    super.addMantenimientoPorAlias(
      this.detFinancieroDirectivoComponent.alias,
      this.detFinancieroDirectivoComponent.getMantenimiento(5)
    );

    super.addMantenimientoPorAlias(
      this.inversionFondoDirectivoComponent.alias,
      this.inversionFondoDirectivoComponent.getMantenimiento(6)
    );

    super.addMantenimientoPorAlias(
      this.participacionDirectivoComponent.alias,
      this.participacionDirectivoComponent.getMantenimiento(7)
    )

    super.addMantenimientoPorAlias(
      this.derechoDirectivoComponent.alias,
      this.derechoDirectivoComponent.getMantenimiento(8)
    );

    super.addMantenimientoPorAlias(
      this.cuentaxCobrarDirectivoComponent.alias,
      this.cuentaxCobrarDirectivoComponent.getMantenimiento(9)
    );

    super.addMantenimientoPorAlias(
      this.vehiculoDirectivoComponent.alias,
      this.vehiculoDirectivoComponent.getMantenimiento(10)
    );

    super.addMantenimientoPorAlias(
      this.bienesDirectivoComponent.alias,
      this.bienesDirectivoComponent.getMantenimiento(11)
    );

    this.rqMantenimiento.c_pk_cpersona = this.mcampos.cpersona;

    // const fbaja = this.fechaToString(this.mcampos.fbaja);
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    const valida: boolean = this.perNaturalInfoComponent.validaGrabar()
      && this.perDetalleInfoComponent.validaGrabar()
      && this.directivoInfoComponent.validaGrabar()
      && this.perDireccionDirectivoComponent.validaGrabar()
      && this.detFinancieroDirectivoComponent.validaGrabar()
      && this.inversionFondoDirectivoComponent.validaGrabar()
      && this.participacionDirectivoComponent.validaGrabar()
      && this.derechoDirectivoComponent.validaGrabar()
      && this.cuentaxCobrarDirectivoComponent.validaGrabar()
      && this.vehiculoDirectivoComponent.validaGrabar()
      && this.bienesDirectivoComponent.validaGrabar();
    return valida;
  }

  public postCommit(resp: any) {
    this.perNaturalInfoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.perNaturalInfoComponent.alias)
    );
    this.perDetalleInfoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.perDetalleInfoComponent.alias)
    );
    this.directivoInfoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.directivoInfoComponent.alias)
    );
    this.perDireccionDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.perDireccionDirectivoComponent.alias)
    );

    this.detFinancieroDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.detFinancieroDirectivoComponent.alias)
    );

    this.inversionFondoDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.inversionFondoDirectivoComponent.alias)
    );
    this.participacionDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.participacionDirectivoComponent.alias)
    );

    this.derechoDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.derechoDirectivoComponent.alias)
    );

    this.vehiculoDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.vehiculoDirectivoComponent.alias)
    );

    this.bienesDirectivoComponent.postCommit(
      resp,
      this.getDtoMantenimiento(this.bienesDirectivoComponent.alias)
    );

  }

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonasSelec(reg: RegSelectedLovI): void {
    if (reg.registro !== undefined) {
      this.mcampos.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

}
