import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { LovBpmGruposComponent } from '@cima/modulos/bpm/lov/bpmgrupos/componentes/lov.bpmgrupos.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-tarea-regla-zona',
  templateUrl: 'tareaReglaZona.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovBpmGruposComponent]
})
export class TareaReglaZonaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  @ViewChild(LovBpmGruposComponent, { static: false })
  private lovGrupos: LovBpmGruposComponent;

  ltareas: SelectItem[] = [{ label: '...', value: null }];
  lzonas: SelectItem[] = [{ label: "...", value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTareaReglaZona', 'TBPMTRAMITEREGLAZONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
    this.consultarCatalogos();
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = {
      ccompania: this.appService.dtoServicios.mradicacion.ccompania,
      czona: null,
      ctarea: null
    }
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenZona', 'nombre', 'nczona', 'i.pk.czona = t.pk.czona and i.pk.ccompania=t.pk.ccompania');
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'nctarea', 'i.pk=t.pk.ctarea');
    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_czona = this.mcampos.czona;
    this.mfiltros.pk_ctarea = this.mcampos.ctarea;
  }


  validaFiltrosConsulta(): boolean {
    return true;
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

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaTareaparam = super.crearConsulta("TbpmTareaParam", "Y", "t.pk", {}, {});
    consultaTareaparam.cantidad = 500;
    this.addConsultaCatalogos("TAREAPARAM", consultaTareaparam, this.ltareas, super.llenaListaCatalogo, "pk");

    const consultazona = super.crearConsulta("TgenZona", "Y", "t.nombre", {}, {});
    consultazona.cantidad = 100;
    this.addConsultaCatalogos("ZONAS", consultazona, this.lzonas, super.llenaListaCatalogo, "pk.czona");

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {

  }

  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cusuario = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
    }
  }


  /**Muestra lov de grupos de bpm */
  mostrarLovGrupos(): void {
    this.lovGrupos.showDialog();
  }

  /**Retorno de lov de grupos de bpm. */
  fijarLovGruposSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cgrupo = reg.registro.pk;
      this.registro.mdatos.ngrupo = reg.registro.nombre;
    }
  }

  llenarzonatabla(event: any) {
    this.registro.mdatos.nczona = event?.originalEvent?.target?.innerText;
  }

  llenartareatabla(event: any) {
    this.registro.mdatos.nctarea = event?.originalEvent?.target?.innerText;
  }

}
