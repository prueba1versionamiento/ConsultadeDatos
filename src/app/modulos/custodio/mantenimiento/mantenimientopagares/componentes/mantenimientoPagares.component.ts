import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-mantenimiento-pagares',
  templateUrl: 'mantenimientoPagares.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class MantenimientoPagaresComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  public ltipodocumentos: SelectItem[] = [{ label: '...', value: null }];
  public lmotivo: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcusDocumento', 'TCUSDOCUMENTO', false, true);
    this.componentehijo = this;
  }
  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }
  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.escargafamiliar = false;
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
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cdocumento', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = 1 ');
    consulta.addSubquery('TperPersonaDetalle', 'csocio', 'csocio', 'i.pk.cpersona=t.cpersona');
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'motivocdetalle', 'i.pk.ccatalogo = 700 and i.pk.cdetalle = t.motivocdetalle');
    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();
    const consultaTipoDocumento = super.crearConsulta('TcusTipoDocumento', 'Y', 't.nombre', null, null, null);
    consultaTipoDocumento.cantidad = 50;
    this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDocumento, this.ltipodocumentos, super.llenaListaCatalogo, 'pk');

    const mfiltrosMetodo: any = { pk_ccatalogo: 700, activo: true };
    const consulta = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, mfiltrosMetodo);
    consulta.cantidad = 20;
    this.addConsultaCatalogos("TIPOMOTIVO", consulta, this.lmotivo, super.llenaListaCatalogo, "pk.cdetalle");

    this.ejecutarConsultaCatalogos();
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.cestatus = "REC";
    this.mfiltros.pk_ctipodocumento = "PG";
    if (!this.estaVacio(this.mcampos.finicio) && !this.estaVacio(this.mcampos.ffin)) {
      this.mfiltrosesp.fcustodiorecepta = 'between ' + this.fechaToInteger(this.mcampos.finicio) + ' and ' + this.fechaToInteger(this.mcampos.ffin);
    }
  }

  validaFiltrosConsulta(): boolean {
    if (this.estaVacio(this.mcampos.finicio) || this.estaVacio(this.mcampos.ffin)) {
      this.mostrarMensajeError('INGRESE RANGO DE FECHA');
      return false;
    }
    return true;
  }

  /** Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.npersonalov = reg.registro.nombre;
      this.mcampos.cpersonalov = reg.registro.cpersona;
      this.mfiltrosigual.cpersona = reg.registro.cpersona;
    }
  }

  fijarmotivoRegistro(value: any, reg: any) {
    let src = this.lmotivo.find((src: any) => src.value == value);
    reg.mdatos.motivocdetalle = src.label ? src.label : null;
  }

}
