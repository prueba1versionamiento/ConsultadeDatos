import { Component, OnInit, ViewChild, Output, EventEmitter } from "@angular/core";
import { Router } from "@angular/router";
import { SelectItem } from "primeng/api";
import { LovUsuariosOriginacionComponent } from "../../lov/usuarios/lov.usuarios.component";
import { LovAgenciasComponent } from "@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Radicacion } from "@cima/libreria/servicios/cima-lib-dto.servicios";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
  selector: 'app-filtros-planificacion',
  templateUrl: 'filtros-planificacion.html',
  standalone: true,
  imports: [SharedModule, LovUsuariosOriginacionComponent, LovAgenciasComponent]
})
export class FiltrosPlanificacionComponent extends BaseComponent implements OnInit {

  @ViewChild(LovUsuariosOriginacionComponent, { static: true })
  public lovUsuarios: LovUsuariosOriginacionComponent;

  @ViewChild(LovAgenciasComponent, { static: true })
  public lovAgencias: LovAgenciasComponent;

  @Output('onFiltroChange')
  public eventoFiltro: EventEmitter<any> = new EventEmitter();

  public ltiposprocesos: SelectItem[] = [];
  public lestadosprocesos: SelectItem[] = [];

  public seleccionadotipoproceso: number = 9;
  public seleccionadoestadoproceso: number = null;

  public constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'FILTROPLANIFICACION', false);
  }

  public ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.router);
    this.mcampos.fdesde = new Date();
    this.mcampos.fhasta = new Date();
    this.consultarCatalogos();
  }

  public mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }

  public mostrarLovAgencias(): void {
    this.lovAgencias.showDialog();
  }

  public fijarLovUsuarioSelected(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.nusuario = reg.registro.mdatos.npersona;
      this.onChangeFiltro();
    }
  }

  public fijarLovAgenciasSelected(reg: any): void {
    if (reg.registro !== undefined && reg.registro.pk.csucursal != this.mcampos.csucursal) {
      this.mcampos.csucursal = reg.registro.pk.csucursal;
      this.mcampos.cagencia = reg.registro.pk.cagencia;
      this.mcampos.nsucursal = reg.registro.mdatos.nsucursal;

      this.mcampos.nusuario = null;
      this.lovUsuarios.limpiarDatos();
      this.lovUsuarios.mfiltrosigual.csucursal = reg.registro.pk.csucursal;
      this.onChangeFiltro();
    }
  }

  private consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const conTipProcesos = super.crearConsulta('ToTipoProceso', 'Y', 't.pk', { estado: 1 }, {}, {});
    this.addConsultaCatalogos('TIPOPROCESO', conTipProcesos, this.ltiposprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');

    if (this.tran !== 4 && this.tran !== 7 && this.tran !== 8) {
      const conEstadoProcesos = super.crearConsulta('ToEstadoProceso', 'Y', 't.pk', { estado: 1 }, { pk: 'not in (0, 1)' }, {});
      this.addConsultaCatalogos('TOESTADOPROCESO', conEstadoProcesos, this.lestadosprocesos, super.llenaListaCatalogo, 'pk', this.componentehijo, false, 'descripcion');
    }

    this.ejecutarConsultaCatalogos();
  }

  public postQueryCatalogos(): void {
    this.lestadosprocesos = [{ label: 'TODOS', value: null }, ...this.lestadosprocesos];
  }

  public onChangeFiltro(): void {
    this.eventoFiltro.emit();
  }

  public dateChange(event: string): void {
    if (event === "desde") {
      this.mcampos.fhasta = this.mcampos.fdesde;
    }
    this.eventoFiltro.emit();
  }

  public setLovAgencia(mradicacion: Radicacion) {
    this.lovUsuarios.limpiarDatos();
    this.mcampos.cagencia = mradicacion.cagencia;
    this.mcampos.csucursal = mradicacion.csucursal;
    this.mcampos.nsucursal = mradicacion.nsucursal;
    this.lovUsuarios.mfiltros.csucursal = mradicacion.csucursal;
    this.mcampos.nusuario = null;
  }

  public setLovAgenciaUsuario(mradicacion: Radicacion) {
    this.lovUsuarios.limpiarDatos();
    this.mcampos.csucursal = mradicacion.csucursal;
    this.mcampos.cusuario = mradicacion.cusuario;
    this.mcampos.nsucursal = mradicacion.nsucursal;
    this.mcampos.nusuario = mradicacion.np;
    this.lovUsuarios.mfiltrosigual.csucursal = mradicacion.csucursal;
    this.lovUsuarios.mfiltrosigual.cusuario = mradicacion.cusuario;
  }
}