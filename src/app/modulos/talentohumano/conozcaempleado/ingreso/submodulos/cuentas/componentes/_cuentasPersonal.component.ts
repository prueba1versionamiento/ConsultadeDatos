import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';
import { LovPaisesComponent } from '../../../../../../generales/lov/paises/componentes/lov.paises.component';

@Component({
  selector: 'app-cuentas-personal',
  templateUrl: '_cuentasPersonal.html',
  standalone: true,
  imports: [SharedModule, LovPaisesComponent]
})
export class CuentasPersonalComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPaisesComponent, { static: false })
  lovPaisesComponent: LovPaisesComponent;

  public ltipocuentas: SelectItem[] = [{ label: '...', value: null }];

  public totalefectivo: number = 0;
  public totalliquido: number;
  public totalOtros: number;

  @Input()
  tipoActivo: string;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuCuentasEmpleado', 'CUENTASPERSONAL', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.tipocuentaccatalogo = 610;
    this.registro.tiporegistroccatalogo = 615;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.mdatos.mtipocuentacdetalle = "";

    switch (this.tipoActivo) {
      case 'ACT':
        this.registro.tiporegistrocdetalle = 'ACT';
        break;
      case 'OTR':
        this.registro.tiporegistrocdetalle = 'OTR';
        break;
      case 'CXC':
        this.registro.tiporegistrocdetalle = 'CXC';
        break;
      default:
        break;
    }
  }

  validarActivo() {
    let info = this.lregistros.find(src => src.mdatos.auxtipocuentacdetalle == '05');
    if (info) {
      info.mdatos.auxsaldo = this.totalefectivo;
    } else {
      this.crearNuevo();
      this.mostrarDialogoGenerico = false;
      this.registro.mdatos.auxtipocuentacdetalle = '05';
      this.registro.mdatos.auxsaldo = this.totalefectivo;
      super.actualizar();
    }

    this.obtenerCalculoLiquido();
  }

  actualizar() {
    if (!this.estaVacio(this.registro.mdatos.ftransaccion)) {
      this.registro.ftransaccion = this.fechaToInteger(this.registro.mdatos.ftransaccion);
    }

    super.actualizar();
    if (this.tipoActivo != 'ACT') {
      this.obtenerCalculoOtros();
    } else {
      this.obtenerCalculoLiquido();
    }
  }

  eliminar() {
    super.eliminar();
    if (this.tipoActivo != 'ACT') {
      this.obtenerCalculoOtros();
    } else {
      this.obtenerCalculoLiquido();
    }
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************
  consultar() {
    //    this.crearDtoConsulta();
    //    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.secuencia', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'mtipocuentacdetalle', 'i.pk.ccatalogo = t.tipocuentaccatalogo and i.pk.cdetalle = t.tipocuentacdetalle');
    consulta.addSubquery('TgenPais', 'nombre', 'npais', 'i.pk=t.cpais');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    switch (this.tipoActivo) {
      case 'ACT':
        this.mfiltros.tiporegistrocdetalle = 'ACT';
        break;
      case 'OTR':
        this.mfiltros.tiporegistrocdetalle = 'OTR';
        break;
      case 'CXC':
        this.mfiltros.tiporegistrocdetalle = 'CXC';
        break;
      default:
        break;
    }
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);

    if (this.tipoActivo != 'ACT') {
      this.obtenerCalculoOtros();
    } else {
      let info = this.lregistros.find(src => src.tipocuentacdetalle == '05');
      if (info) {
        this.totalefectivo = info.saldo;
        info.mdatos.auxtipocuentacdetalle = '05'
        info.mdatos.auxsaldo = info.saldo;
      }
      this.obtenerCalculoLiquido();
    }

    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (item !== undefined && !this.estaVacio(item.ftransaccion)) {
          item.mdatos.ftransaccion = this.integerToDate(item.ftransaccion);
        }
      }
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public actualizarRegistro(event: any, reg: any) {
    this.registro.mdatos.mtipocuentacdetalle = this.ltipocuentas.find(src => src.value == event.value).label;
  }


  public obtenerCalculoLiquido() {
    let sumaLiquido = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (item !== undefined && !isNaN(item.saldo) && item.tipocuentacdetalle != '05' && item.tipocuentacdetalle != null) {
          sumaLiquido += parseFloat(item.saldo);
        }
      }
    }

    if (this.totalefectivo !== undefined && !isNaN(this.totalefectivo)) {
      sumaLiquido += this.totalefectivo;
    }

    this.totalliquido = sumaLiquido;
  }


  public obtenerCalculoOtros() {
    let sumaTotal = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item = this.lregistros[i];
        if (item !== undefined && !isNaN(item.saldo)) {
          sumaTotal += parseFloat(item.saldo);
        }
      }
    }
    this.totalOtros = sumaTotal;
  }

  obtenerListaActivos(): any {
    let activos = [];
    if (this.tipoActivo != 'ACT') {
      activos = this.lregistros;
    } else {
      for (const i in this.lregistros) {
        if (this.lregistros.hasOwnProperty(i)) {
          const item = this.lregistros[i];
          if (item !== undefined && item.tipocuentacdetalle != '05' && item.tipocuentacdetalle != null) {
            activos.push(item);
          }
        }
      }
    }
    return activos;
  }



  mostrarLovPais() {
    this.lovPaisesComponent.consultar();
    this.lovPaisesComponent.showDialog();
  }


  fijarLovPais(data: any) {
    this.registro.cpais = data.registro.pk;
    this.registro.mdatos.npais = data.registro.nombre;
  }

}
