import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosOriginacionComponent } from '@cima/modulos/originacion/lov/usuarios/lov.usuarios.component';
import { LovBpmGruposComponent } from '@cima/modulos/bpm/lov/bpmgrupos/componentes/lov.bpmgrupos.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';


@Component({
  selector: 'app-canal-recepcion',
  templateUrl: 'tramitereglacomitecred.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosComponent, LovBpmGruposComponent]
})
export class TramiteReglaComiteCredComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild("lovusuario", { static: false })
  private lovUsuarios: LovUsuariosOriginacionComponent;

  @ViewChild(LovBpmGruposComponent, { static: false })
  private lovGrupos: LovBpmGruposComponent;

  public larreglopagos: SelectItem[] = [{ label: '...', value: null }];
  public ltipotarea: SelectItem[] = [{ label: '...', value: null }];
  public lsucursal: SelectItem[] = [{ label: '...', value: null }];
  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public todasLasSucursales = true;
  public ltareasfiltro: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TbpmTramiteReglaComiteCred', 'REGLACOMITECREDITO', false, true);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.csucursal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.addSubquery('TbpmGrupos', 'nombre', 'ngrupo', 'i.pk=t.cgrupo');
    consulta.addSubquery('TbpmTareaParam', 'nombre', 'ntarea', 'i.pk=t.pk.ctarea');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal=t.csucursal');
    consulta.addSubquery('TcarTipoArregloPago', 'nombre', 'ntipoarreglopagos', 'i.pk=t.ctipoarreglopagos');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuario)');
    consulta.cantidad = 1000;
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
    if (this.ltareasfiltro.length == 1) {
      this.generarCatalogoTareas();
    }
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

    const consultaTipoTarea = super.crearConsulta('TbpmTareaParam', 'Y', 't.nombre', null, null, { activo: 1 });
    consultaTipoTarea.cantidad = 200;
    this.addConsultaCatalogos('LTIPOTAREA', consultaTipoTarea, this.ltipotarea, super.llenaListaCatalogo, 'pk');

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', null, null, null);
    consultaSucursal.cantidad = 100;
    this.addConsultaCatalogos('LSUCURSAL', consultaSucursal, this.lsucursal, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaArregloPagos = super.crearConsulta('TcarTipoArregloPago', 'Y', 't.nombre', null, null, null);
    consultaArregloPagos.cantidad = 100;
    this.addConsultaCatalogos('LARREGLOPAGOS', consultaArregloPagos, null, null, 'pk');

    this.addConsultaCatalogos('LSUCURSALES', consultaSucursal, this.lsucursales, this.llenaListaCatalogo, 'pk.csucursal');

    this.ejecutarConsultaCatalogos();
  }

  postQueryCatalogos(resp) {
    let larreglo: any[] = resp.LARREGLOPAGOS;
    if (larreglo) {
      this.larreglopagos = larreglo.map(o => {
        return {
          value: o.pk,
          label: o.nombre
        }
      });
      this.larreglopagos.unshift({ value: "NUE", label: "NUEVA SOLICITUD" })
      this.larreglopagos.unshift({ label: '...', value: null })
    }
  }

  fijarTipoTarea() {
    const opcion = this.ltipotarea.find(op => op.value === this.registro.pk.ctarea)
    if (opcion) {
      this.registro.mdatos.ntarea = opcion.label;
    }
  }

  fijarSucursal() {
    const opcion = this.lsucursal.find(op => op.value === this.registro.csucursal)
    if (opcion) {
      this.registro.mdatos.nsucursal = opcion.label;
    }
  }


  fijarTipoArregloPagos() {
    const opcion = this.larreglopagos.find(op => op.value === this.registro.ctipoarreglopagos)
    if (opcion) {
      this.registro.mdatos.ntipoarreglopagos = opcion.label;
    }
  }

  /* love usuarios */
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

      // Encera persona
      /* this.registro.cusuario = null;
      this.registro.mdatos.npersona = null; */
    }
  }

  generarCatalogoTareas(): void {
    const arr = this.lregistrosOriginales.map(elem => ({
      value: elem.pk.ctarea,
      label: elem.mdatos.ntarea
    }));

    let lista = arr.filter((item, index, self) =>
      index === self.findIndex(t => t.value === item.value)
    );
    this.ltareasfiltro = this.ltareasfiltro.concat(super.clone(lista))
  }

  public actualizarTodasSucursales() {
    if (this.todasLasSucursales) {
      this.mfiltros.csucursal = null;
    }
  }
}
