import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-empresa',
  templateUrl: 'empresa.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class EmpresaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('pconsulta', { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild('pcrear', { static: false })
  private lovPersonasCrear: LovPersonasComponent;

  public ltipoempresa: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisEmpresaProveedora', 'EMPRESA', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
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
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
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

  /**Muestra lov de personas */
  mostrarLovPersonas(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.identificacion = reg.registro.identificacion;
      this.consultar();
    }
  }

  /**Muestra lov de personas */
  mostrarLovPersonasCreaEmpresa(): void {
    this.lovPersonasCrear.mfiltros.tipodepersona = 'J';
    this.lovPersonasCrear.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelecCreaEmpresa(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.ccompania = reg.registro.ccompania;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.mdatos.identificacion = reg.registro.identificacion;
    }
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const cSuc = super.crearConsulta('TvisTipoEmpresa', 'Y', 't.nombre', {}, {});
    cSuc.cantidad = 1000;
    this.addConsultaCatalogos('TIPOEMPRESA', cSuc, this.ltipoempresa, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }
}
