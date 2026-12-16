import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-sancion',
  templateUrl: 'sancion.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent],
})
export class SancionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('lovpersona', { static: false })
  private lovPersonas: LovPersonasComponent;

  public ltipossancion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuSancion', 'SANCION', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
    this.mcampos.camposfecha.fsancion = null;
  }

  crearNuevo() {
    if (!super.validaFiltrosRequeridos()) {
      return;
    }
    super.crearNuevo();
    this.registro.ctiposancionccatalogo = 9388;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.cpersona = this.mfiltros.cpersona;
  }

  actualizar() {
    this.registro.fsancion = this.fechaToInteger(this.registro.mdatos.fsancion);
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

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fsancion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ncatalogo', 't.ctiposancionccatalogo=i.pk.ccatalogo and t.ctiposancioncdetalle=i.pk.cdetalle');
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  fijarLovPersonaSelec(reg: any): void {
    if (!this.estaVacio(reg.registro)) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }


  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }


  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const cTipoSancion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, { pk_ccatalogo: 9388, activo: true });
    cTipoSancion.cantidad = 20;
    this.addConsultaCatalogos('TIPOSANCION', cTipoSancion, this.ltipossancion, super.llenaListaCatalogo, 'pk.cdetalle', null, true);

    this.ejecutarConsultaCatalogos();
  }
}
