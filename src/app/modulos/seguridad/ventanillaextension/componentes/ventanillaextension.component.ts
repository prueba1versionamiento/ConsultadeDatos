import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { LovVentanillasExtensionComponent } from '@cima/modulos/generales/lov/ventanillasextension/componentes/lov.ventanillasextension.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { FileUploadModule } from 'primeng/fileupload';
import { ChipModule } from 'primeng/chip';
import { PickListModule } from 'primeng/picklist';

@Component({
  selector: 'app-ventanilla-extension',
  templateUrl: './ventanillaextension.html',
  standalone: true,
  imports: [SharedModule, FileUploadModule, ChipModule, PickListModule]
})
export class VentanillaExtensionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovVentanillasExtensionComponent, { static: false })
  private lovVentanilla: LovVentanillasExtensionComponent;

  public lusuariosconsulta: any[] = [];
  public lusuariosasignados: any[] = [];
  public lusuariosprocesados: any[] = [];
  public lusuariosOriginal: any[] = [];
  public lusuariosErrores: any[] = [];
  public showErrores: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'ABSTRACT', 'VENTANILLAEXTENSION', false);
  }

  ngOnInit(): void {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.lusuariosconsulta = [];
    this.lusuariosasignados = [];

    /*Consultar usuarios */
    this.consultaUsuariosVentanilla();
  }

  ngAfterViewInit() {
  }

  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (resp.cod === 'OK') {
      this.lusuariosconsulta = JSON.parse(JSON.stringify(resp.LUSUARIOS));
      this.lusuariosOriginal = JSON.parse(JSON.stringify(resp.LUSUARIOS));
    }
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);

    if (resp.cod === 'OK') {
      this.lusuariosasignados = [];
      this.lusuariosasignados = resp.listaRegistros;

      if (resp.listaRegistrosErrores.length > 0) {
        this.lusuariosErrores = resp.listaRegistrosErrores;
        this.showErrores = true;
        this.lusuariosprocesados = [...this.lusuariosasignados, ...this.lusuariosErrores];

        //Se procesaron todos los usuarios
        if (this.lusuariosprocesados.length == this.lusuariosconsulta.length) {
          this.lusuariosconsulta = this.lusuariosconsulta.filter(item => this.lusuariosErrores.some(elem => elem.cpersona === item.cpersona));
        } else {
          this.lusuariosconsulta = this.lusuariosOriginal.filter(item => !this.lusuariosasignados.some(elem => elem.cpersona === item.cpersona));
        }
      }
    }
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
  }

  consultarCatalogos(): void {
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    super.cancelar();
  }

  actualizar() {
    super.actualizar();
  }

  grabar(): void {
    this.lmantenimiento = [];

    if (this.estaVacio(this.lusuariosasignados)) {
      this.rqMantenimiento.lasignaciones = this.lusuariosconsulta;
    } else {
      this.rqMantenimiento.lasignaciones = this.lusuariosasignados;
    }
    this.crearDtoMantenimiento();
    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  consultaUsuariosVentanilla(): void {
    this.validaFiltros = false;
    this.rqConsulta.csucursal = this.appService.dtoServicios.mradicacion['csucursal'];
    this.rqConsulta.CODIGOCONSULTA = 'CONSULTAUSUARIOSVENTANILLA';
    super.consultar();
  }
}